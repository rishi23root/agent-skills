// The reader of the HTML GitHub renders, for gate.mjs and launch.mjs.
//
// parse(html) gives a tree: an element is { tag, attrs, kids }, with `attrs` the
// raw text of its start tag, and a piece of text is { text }, decoded. GitHub
// writes this HTML from a parsed page, so its tags pair up. HTML whose tags do
// not is not that page, and reading it throws NotThePage.

// A comment, or a start or end tag with its attributes.
const TOKEN = /<!--[\s\S]*?-->|<(\/?)([a-z][a-z0-9-]*)((?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>=`]+))?)*)\s*(\/?)>/gi;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const decode = (s) => s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(amp|lt|gt|quot|apos|nbsp));/gi,
  (_, dec, hex, name) => (name ? ENTITIES[name.toLowerCase()] : String.fromCodePoint(dec ? Number(dec) : parseInt(hex, 16))));

export class NotThePage extends Error {}

export function parse(html) {
  const root = { tag: '', attrs: '', kids: [] };
  const open = [root];
  const text = (s) => {
    if (s.includes('<')) throw new NotThePage('a `<` that is no tag');
    if (s) open.at(-1).kids.push({ text: decode(s) });
  };
  let at = 0;
  for (const m of html.matchAll(TOKEN)) {
    text(html.slice(at, m.index));
    at = m.index + m[0].length;
    const [, end, name, attrs, selfClosed] = m;
    if (!name) continue; // a comment
    const tag = name.toLowerCase();
    if (end) {
      if (open.pop().tag !== tag) throw new NotThePage(`an end tag </${tag}> with no start`);
    } else {
      const node = { tag, attrs, kids: [] };
      open.at(-1).kids.push(node);
      if (!VOID.has(tag) && !selfClosed) open.push(node);
    }
  }
  text(html.slice(at));
  if (open.length !== 1) throw new NotThePage(`an unclosed <${open.at(-1).tag}>`);
  return root;
}
