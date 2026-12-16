import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

const colSet = Object.create(null);
const cols = [];
const flat = new Array(rows.length);
const needsQuote = /[",\n\r]/;

function walk(obj, prefix, out) {
  for (const k in obj) {
    const v = obj[k];
    const col = prefix ? prefix + '.' + k : k;
    if (v !== null && typeof v === 'object') {
      if (Array.isArray(v)) {
        out[col] = JSON.stringify(v);
        if (!(col in colSet)) { colSet[col] = 1; cols.push(col); }
      } else {
        walk(v, col, out);
      }
    } else {
      out[col] = v === null ? '' : typeof v === 'string' ? v : '' + v;
      if (!(col in colSet)) { colSet[col] = 1; cols.push(col); }
    }
  }
}

for (let i = 0; i < rows.length; i++) {
  const out = Object.create(null);
  walk(rows[i], '', out);
  flat[i] = out;
}

cols.sort();
const parts = [];
let line = '';
for (let j = 0; j < cols.length; j++) {
  const c = cols[j];
  if (j) line += ',';
  line += needsQuote.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
}
parts.push(line);
for (let i = 0; i < flat.length; i++) {
  const row = flat[i];
  line = '';
  for (let j = 0; j < cols.length; j++) {
    if (j) line += ',';
    const cell = row[cols[j]];
    if (cell !== undefined && cell !== '') {
      line += needsQuote.test(cell) ? '"' + cell.replace(/"/g, '""') + '"' : cell;
    }
  }
  parts.push(line);
}
writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), parts.join('\n') + '\n');
