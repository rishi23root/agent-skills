#!/usr/bin/env node
// PreToolUse hook for skills/principles/human-gates.md, guardrail 1.
// Rewriting git history, merging a PR and turning on auto-merge go to a
// supervised prompt in any permission mode. Nothing else is touched: every
// other call gets no decision from this hook and runs in the thread's mode.
// It reads only the command text. A command built at run time (a script, an
// alias, `sh -c "$X"`) is not seen. See docs/autonomy.md, "What is enforced".
import { fileURLToPath } from 'node:url';

// Each rule: the subcommand, a test on the text after it, and the reason.
const ANY = /^/;
const GIT = [
  ['push', /(\s--force\b|\s--force-with-lease\b|\s--force-if-includes\b|\s-[a-zA-Z]*f\b|\s\+\S)/, 'force-push'],
  ['push', /(\s--delete\b|\s-[a-zA-Z]*d\b|\s:\S)/, 'deletes a remote branch'],
  ['push', /\s\+?(\S+:)?(refs\/heads\/)?(main|master)(\s|$)/, 'pushes to the default branch, which is a merge'],
  ['pull', /\s(--rebase\b(?!=false)|-[a-zA-Z]*r\b)/, 'rebase'],
  ['reset', ANY, 'reset'],
  ['rebase', ANY, 'rebase'],
  ['commit', /\s--amend\b/, 'amend'],
  ['branch', /\s(-[a-zA-Z]*[dDfmM]\b|--delete\b|--force\b|--move\b)/, 'deletes or moves a branch'],
  ['filter-branch', ANY, 'rewrites history'],
  ['filter-repo', ANY, 'rewrites history'],
  ['replace', ANY, 'rewrites history'],
  ['update-ref', ANY, 'moves a ref'],
  ['reflog', /^\s*(expire|delete)\b/, 'drops reflog entries'],
  ['checkout', /\s(-B|--force-create)\b/, 'resets a branch'],
  ['switch', /\s(-C|--force-create)\b/, 'resets a branch'],
];
const GH = [
  ['pr', /^(\s+(-R|--repo)\s+\S+|\s+-\S+)*\s+merge\b/, 'merges a PR or turns on auto-merge'],
  ['api', /(\/merges?\b|enablePullRequestAutoMerge|mergePullRequest|mergeBranch|enqueuePullRequest)/, 'merges through the API'],
  ['repo', /^\s*edit\b.*--enable-auto-merge\b/, 'turns on auto-merge'],
];
// Global options that take a value, so the subcommand is found after them.
const VALUED = { git: ['-C', '-c', '--git-dir', '--work-tree', '--namespace'], gh: ['-R', '--repo', '--hostname'] };

function sub(part, bin) {
  // Quote-aware split, so `git -C "/a b" rebase` still finds the subcommand.
  const words = (part.match(/"[^"]*"|'[^']*'|\S+/g) || []).map((w) => w.replace(/^["']|["']$/g, ''));
  const at = words.findIndex((w) => w === bin || w.endsWith('/' + bin));
  if (at < 0) return null;
  let i = at + 1;
  while (i < words.length && words[i].startsWith('-')) i += VALUED[bin].includes(words[i]) ? 2 : 1;
  return i < words.length ? { cmd: words[i], rest: ' ' + words.slice(i + 1).join(' ') } : null;
}

// Split on shell separators, then test each part that runs git or gh.
export function reason(command) {
  for (const part of String(command || '').split(/&&|\|\||[;|&\n(`]|\$\(/)) {
    for (const [bin, rules] of [['git', GIT], ['gh', GH]]) {
      const s = sub(part, bin);
      if (!s) continue;
      for (const [cmd, re, why] of rules) if (s.cmd === cmd && re.test(s.rest)) return `${bin}: ${why}`;
    }
  }
  return null;
}

export function decide(input) {
  const tool = input?.tool_name || '';
  const why = /(^|__)(pull_request_merge|merge_pull_request|enable_auto_merge)$/.test(tool)
    ? 'merges a PR'
    : tool === 'Bash' ? reason(input?.tool_input?.command) : null;
  if (!why) return null;
  return {
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'ask',
      permissionDecisionReason: `Human gate (skills/principles/human-gates.md): ${why}. Needs the owner's word, in any mode.`,
    },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let raw = '';
  process.stdin.on('data', (c) => { raw += c; });
  process.stdin.on('end', () => {
    let input;
    try { input = JSON.parse(raw); } catch { process.exit(0); }
    const out = decide(input);
    if (out) process.stdout.write(JSON.stringify(out));
    process.exit(0);
  });
}
