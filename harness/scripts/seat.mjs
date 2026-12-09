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
// could not be read.
import { readSettings, modelRows, REASONING } from './dot-factory.mjs';

const SEATS = ['junior', 'mid', 'senior', '10x'];
const NAME = /^[A-Za-z0-9][A-Za-z0-9._\/:@-]*$/;
const USAGE = 'usage: seat.mjs <junior|mid|senior|10x> [--down <provider>[/<model>]]... [--reasoning <level>] [--why "<reason>"] [--dir <folder>]';
const usage = (msg) => { if (msg) console.error(msg); console.error(USAGE); process.exit(1); };
const refuse = (msg) => { console.error(msg); process.exit(1); };

const argv = process.argv.slice(2);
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

const fail = (msg) => { console.error(msg); process.exit(2); };
let text;
try {
  text = readSettings(dir).text;
} catch (e) {
  fail(`cannot read .factory: ${e.message}`);
}
if (text === null) {
  console.log(`Seat start: ${seat}, no row, this session's own model, reason: no .factory in the main checkout`);
  process.exit(0);
}
let rows;
try {
  rows = modelRows(text, seat, fail);
} catch (e) {
  fail(`cannot read .factory: ${e.message}`);
}
if (rows.length === 0) {
  console.log(`Seat start: ${seat}, no row, this session's own model, reason: .factory has no row for ${seat}`);
  process.exit(0);
}

const isDown = (r) => down.includes(r.provider) || down.includes(`${r.provider}/${r.model}`);
const index = rows.findIndex((r) => !isDown(r));
if (index === -1) {
  if (!why) refuse(`every row is down: say why with --why "<reason>"`);
  console.log(`Seat start: ${seat}, no row, this session's own model, reason: every row is down: ${why}`);
  process.exit(0);
}

const row = rows[index];
const n = index + 1;
const m = rows.length;
if (reasoning !== undefined && (!row.highest || REASONING.indexOf(reasoning) > REASONING.indexOf(row.highest))) {
  refuse(`reasoning ${reasoning} is above the highest of row ${n} (${row.highest || 'none'})`);
}
const used = reasoning ?? row.usual;
const differs = reasoning !== undefined && reasoning !== row.usual;
if ((n > 1 || differs) && !why) {
  const say = ` say why with --why "<reason>"`;
  if (n > 1 && differs) refuse(`row ${n} is not the first, or reasoning ${used} is not the default ${row.usual}:${say}`);
  if (n > 1) refuse(`row ${n} is not the first:${say}`);
  refuse(`reasoning ${used} is not the row's default ${row.usual}:${say}`);
}
const reason = why ? `, reason: ${why}` : '';
console.log(`Seat start: ${seat}, row ${n} of ${m}, ${row.provider} ${row.model}, reasoning ${used || 'default'}${reason}`);
