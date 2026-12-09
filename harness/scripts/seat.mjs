// Prints the seat-start line: which .factory row a seat starts on, and why.
// The rule is skills/dispatch/helper-start.md, "Starting a seat"; the row
// order is skills/dispatch/dot-factory.md, "A seat's model". It reads the
// main checkout's .factory, starts nothing and writes nothing.
//
//   node harness/scripts/seat.mjs <junior|mid|senior|10x>
//     [--down <provider>[/<model>]]...  a row that cannot run now: take the next
//     [--reasoning <level>]             not the row's default, up to its highest
//     [--why "<reason>"]                needed for a row after the first, or a
//                                       reasoning that is not the default
//     [--dir <folder in the project>]   default: the current folder
//
// Exit 0: the line on stdout. 1: refused, the reason on stderr. 2: .factory
// could not be read, or --dir is not a folder.
//
// seatStart() is the same rule for launch.mjs, which prints the line in its
// output and refuses the start with the refusal.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readSettings, modelRows, REASONING } from './dot-factory.mjs';

const SEATS = ['junior', 'mid', 'senior', '10x'];
const NAME = /^[A-Za-z0-9][A-Za-z0-9._\/:@-]*$/;
const USAGE = 'usage: seat.mjs <junior|mid|senior|10x> [--down <provider>[/<model>]]... [--reasoning <level>] [--why "<reason>"] [--dir <folder>]';

// The seat-start line for `seat`, from the main checkout's .factory text (null:
// there is none). `down`: providers or provider/model names that cannot run
// now. `reasoning`: a level, or undefined for the row's default. `why`: the
// reason, one line. Returns { line } or { refusal }, the reason the start may
// not go on. Throws when the rows cannot be read.
export function seatStart(text, seat, { down = [], reasoning, why } = {}) {
  const head = `Seat start: ${seat}, no row, this session's own model`;
  if (text === null || text === undefined) return { line: `${head}, reason: no .factory in the main checkout` };
  const rows = modelRows(text, seat);
  if (!rows.length) return { line: `${head}, reason: .factory has no row for ${seat}` };
  const isDown = (r) => down.includes(r.provider) || down.includes(`${r.provider}/${r.model}`);
  const index = rows.findIndex((r) => !isDown(r));
  if (index === -1) {
    if (!why) return { refusal: 'every row is down: say why with --why "<reason>"' };
    return { line: `${head}, reason: every row is down: ${why}` };
  }
  const row = rows[index];
  const n = index + 1;
  const m = rows.length;
  if (reasoning !== undefined && (!row.highest || REASONING.indexOf(reasoning) > REASONING.indexOf(row.highest))) {
    return { refusal: `reasoning ${reasoning} is above the highest of row ${n} (${row.highest || 'none'})` };
  }
  const used = reasoning ?? row.usual;
  const differs = reasoning !== undefined && reasoning !== row.usual;
  if ((n > 1 || differs) && !why) {
    const say = ' say why with --why "<reason>"';
    if (n > 1 && differs) return { refusal: `row ${n} is not the first, or reasoning ${used} is not the default ${row.usual}:${say}` };
    if (n > 1) return { refusal: `row ${n} is not the first:${say}` };
    return { refusal: `reasoning ${used} is not the row's default ${row.usual}:${say}` };
  }
  const reason = why ? `, reason: ${why}` : '';
  return { line: `Seat start: ${seat}, row ${n} of ${m}, ${row.provider} ${row.model}, reasoning ${used || 'default'}${reason}` };
}

// Only the CLI below runs when this file is run directly; an import gets the functions.
function main(argv) {
  const usage = (msg) => { if (msg) console.error(msg); console.error(USAGE); process.exit(1); };
  const refuse = (msg) => { console.error(msg); process.exit(1); };
  const fail = (msg) => { console.error(msg); process.exit(2); };

  let seat;
  const down = [];
  let reasoning, why, dir = process.cwd();
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = () => {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) usage(`${a} needs a value`);
      return v;
    };
    if (a === '--down') {
      const v = value();
      if (!NAME.test(v)) usage(`--down takes a provider or provider/model, got "${v}"`);
      down.push(v);
    } else if (a === '--reasoning') {
      reasoning = value();
      if (!REASONING.includes(reasoning)) usage(`--reasoning must be one of: ${REASONING.join(', ')}`);
    } else if (a === '--why') {
      why = value();
      if (!why.trim() || why.length > 200 || /[\r\n]/.test(why)) usage('--why must be one line, at most 200 characters');
    } else if (a === '--dir') {
      dir = value();
    } else if (a.startsWith('--')) {
      usage(`unknown argument ${a}`);
    } else if (seat === undefined) {
      seat = a;
    } else {
      usage(`unexpected argument ${a}`);
    }
  }
  if (!SEATS.includes(seat)) usage(`the seat must be one of: ${SEATS.join(', ')}`);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) fail(`--dir ${dir} is not a folder`);

  let settings;
  try { settings = readSettings(dir); } catch (e) { fail(`cannot read .factory: ${e.message}`); }
  if (settings.folder) fail('.factory is still the old state folder: run harness/scripts/setup.mjs --move-state in the project');
  let result;
  try { result = seatStart(settings.text, seat, { down, reasoning, why }); } catch (e) { fail(`cannot read .factory: ${e.message}`); }
  if (result.refusal) refuse(result.refusal);
  console.log(result.line);
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
