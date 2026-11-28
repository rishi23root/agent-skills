import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reason, decide } from './human-gates.mjs';

const ask = [
  'git push --force origin feat', 'git push -f', 'git push --force-with-lease',
  'git push origin +feat', 'git push origin --delete feat', 'git push origin :feat',
  'git push origin main', 'git push origin HEAD:main', 'git reset --hard HEAD~1',
  'git reset HEAD file', 'git rebase origin/main', 'git -C /x rebase -i main',
  'git commit --amend --no-edit', 'git branch -D old', 'git branch -d old',
  'git branch -f main HEAD', 'git filter-repo --path x', 'git filter-branch',
  'git update-ref -d refs/heads/x', 'git reflog expire --all', 'git checkout -B feat',
  'cd x && git rebase main', 'echo ok; git reset --soft HEAD~1',
  'gh pr merge 5 --merge', 'gh pr merge 5 --auto --squash', 'gh -R a/b pr merge 5',
  'gh api -X PUT repos/a/b/pulls/5/merge', "gh api graphql -f query='mutation { enablePullRequestAutoMerge(input:{}) { clientMutationId } }'",
  'gh repo edit --enable-auto-merge', '/usr/bin/git push -f', 'git -c a=b push --force',
  'git push origin feat:main', 'git push origin HEAD:main --no-verify', 'git push origin factory/x:main -u',
  'git push origin main --tags', 'git pull --rebase', 'git pull -r origin main', 'git branch -m old new',
  'gh pr -R a/b merge 5', 'git -C "/a b" rebase main', 'git switch -C feat', 'xargs git branch -D',
];
const pass = [
  'git fetch origin', 'git status', 'git log --oneline -5', 'git diff main',
  'git push -u origin factory/x', 'git push origin feat', 'git commit -m "reset docs"',
  'git branch', 'git branch -a', 'git pull', 'git pull --rebase=false', 'git push origin feat-main', 'git checkout -b new', 'git merge-base main HEAD',
  'gh pr view 5', 'gh pr create --draft', 'gh pr checks 5', 'gh api repos/a/b/pulls/5',
  'npm install', 'npm ci', 'npm upgrade', 'node scripts/validate.mjs --write',
  'cat .github/workflows/validate.yml', 'grep -n rebase skills/ship/SKILL.md',
];

test('history rewrites and merges ask', () => {
  for (const c of ask) assert.ok(reason(c), `should ask: ${c}`);
});
test('routine commands, dependencies and deploy config are left alone', () => {
  for (const c of pass) assert.equal(reason(c), null, `should pass: ${c}`);
});
test('merge tools ask; other tools get no decision', () => {
  assert.equal(decide({ tool_name: 'mcp__t3-code__pull_request_merge', tool_input: {} }).hookSpecificOutput.permissionDecision, 'ask');
  assert.equal(decide({ tool_name: 'mcp__t3-code__pull_request_create', tool_input: {} }), null);
  assert.equal(decide({ tool_name: 'Edit', tool_input: { file_path: 'package.json' } }), null);
  assert.equal(decide({ tool_name: 'Bash', tool_input: { command: 'git push --force' } }).hookSpecificOutput.permissionDecision, 'ask');
});
