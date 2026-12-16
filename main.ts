import fs from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir)[0];
const rows = JSON.parse(fs.readFileSync(inDir + '/' + name, 'utf8'));

const needsQuote = /[",\n\r]/;
const esc = (c) => (needsQuote.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c);

// One walk per row, recording flat [columnId, cell, columnId, cell, ...]
// pairs. Column names are interned to ids in a null-prototype object, so
// keys like "__proto__" are ordinary names and the output phase never
// hashes a column name again.
const colId = Object.create(null);
const cols = [];
const flat = new Array(rows.length);
let cells = 0;

function walk(obj, prefix, out) {
  for (const k in obj) {
    const v = obj[k];
    const col = prefix ? prefix + '.' + k : k;
    const t = typeof v;
    let cell;
    if (t === 'string') cell = v;
    else if (t === 'object') {
      if (v === null) cell = '';
      else if (Array.isArray(v)) cell = JSON.stringify(v);
      else { walk(v, col, out); continue; }
    } else cell = '' + v; // number (JSON.stringify form) or boolean
    let id = colId[col];
    if (id === undefined) { id = cols.length; colId[col] = id; cols.push(col); }
    out.push(id, cell);
  }
}

for (let i = 0; i < rows.length; i++) {
  const out = [];
  walk(rows[i], '', out);
  flat[i] = out;
  cells += out.length >> 1;
}

// Default sort: UTF-16 code-unit order, exactly as specified.
const sorted = cols.slice().sort();
const C = sorted.length;
const header = sorted.map(esc).join(',');
const pos = Object.create(null);
for (let j = 0; j < C; j++) pos[sorted[j]] = j;
const perm = new Int32Array(cols.length); // column id -> output position
for (let id = 0; id < cols.length; id++) perm[id] = pos[cols[id]];

let output;
if (C * rows.length > 4 * cells) {
  // Sparse: most cells are empty, so emit prebuilt comma runs between
  // the present cells (insertion-sorted by position; rows are short)
  // instead of touching every column of every row.
  const commas = [''];
  for (let j = 1; j <= C; j++) commas.push(commas[j - 1] + ',');
  const parts = new Array(flat.length + 1);
  parts[0] = header;
  for (let ri = 0; ri < flat.length; ri++) {
    const row = flat[ri];
    const ent = [];
    for (let i = 0; i < row.length; i += 2) {
      const c = row[i + 1];
      if (c !== '') ent.push(perm[row[i]], c);
    }
    for (let i = 2; i < ent.length; i += 2) {
      const p = ent[i], c = ent[i + 1];
      let j = i - 2;
      while (j >= 0 && ent[j] > p) { ent[j + 2] = ent[j]; ent[j + 3] = ent[j + 1]; j -= 2; }
      ent[j + 2] = p; ent[j + 3] = c;
    }
    let line = '', prev = -1;
    for (let i = 0; i < ent.length; i += 2) {
      line += commas[prev < 0 ? ent[i] : ent[i] - prev] + esc(ent[i + 1]);
      prev = ent[i];
    }
    parts[ri + 1] = line + (C === 0 ? '' : commas[prev < 0 ? C - 1 : C - 1 - prev]);
  }
  output = parts.join('\n') + '\n';
} else {
  // Dense: fill a row array at each cell's position and join it.
  output = header + '\n';
  for (let ri = 0; ri < flat.length; ri++) {
    const row = flat[ri];
    const f = new Array(C).fill('');
    for (let i = 0; i < row.length; i += 2) {
      const c = row[i + 1];
      if (c !== '') f[perm[row[i]]] = esc(c);
    }
    output += f.join(',') + '\n';
  }
}
fs.writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), output);
