'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { parseArgs } = require('node:util');

const header = ['Kampffertigkeit(Anwendungsgebiet)', 'Name', '#', 'TP', 'RW', 'LZ', 'AT/PA', 'Härte', 'Modifikatoren'];
const aliases = new Map([
  ['Einhandhiebwaffe', 'Einhandhiebwaffen'],
  ['Kurzfeuerwaffe', 'Kurzfeuerwaffen']
]);

function escapeCell(value) {
  return value.replace(/[\\|*_`~$\[\]<>]/g, '\\$&');
}

function generate({ values }) {
  if (!Array.isArray(values) || !Array.isArray(values[1]) ||
      !header.every((field, i) => values[1][i]?.trim() === field)) {
    throw new Error('Ungültiger Tabellenkopf in Gegenstände!A2:I2');
  }
  const groups = new Map();
  const skipped = [];
  const profiles = [];
  let weapons = 0;
  for (const [index, raw] of values.entries()) {
    if (index < 2) continue;
    const cells = Array.from({ length: 9 }, (_, i) => String(raw[i] ?? '').trim());
    const [talent, name, k, tp, rw, lz, wm, hardness, modifiers] = cells;
    if (!cells.some(Boolean) || cells.join('|') === '||0||-||0/0|10|') continue;
    const group = aliases.get(talent) ?? talent;
    const key = name.normalize('NFC').toLocaleLowerCase('de');
    let reason;
    if (!group || !name) reason = 'Talentgruppe oder Name fehlt';
    else if (cells.some(cell => /[\r\n]|^#(?:REF!|N\/A|VALUE!|DIV\/0!|NAME\?|NUM!|ERROR!|NULL!)/i.test(cell))) reason = 'Zeilenumbruch oder Formelfehler';
    else if (!/^\d+(?:[,.]\d+)?$/.test(k) || !rw || !wm || !hardness) reason = 'K, RW, AT/PA oder Härte fehlt oder ist ungültig';
    else if (groups.get(group)?.has(key)) reason = 'Name innerhalb der Talentgruppe doppelt';
    if (reason) {
      skipped.push({ row: index + 1, name: name || '(ohne Namen)', reason });
      continue;
    }
    if (!groups.has(group)) groups.set(group, new Map());
    const properties = modifiers.split(';').map(item => item.trim()).filter(Boolean);
    if (lz) properties.unshift('Ladezeit: ' + lz);
    const fields = [tp || '-', rw, wm, hardness, properties.join(', ')].map(escapeCell);
    groups.get(group).set(key, '| **' + escapeCell(name) + ' (K' + k + ')** | ' + fields.join(' | ') + ' |');
    profiles.push({ row: index + 1, talent: group, name, k, tp, rw, lz, wm, haerte: hardness, eigenschaften: modifiers });
    weapons++;
  }
  if (!weapons) throw new Error('Keine verwendbaren Waffenprofile');
  const lines = ['---', 'id: rule.kampf.waffen.waffen-nach-talent', 'title: "Waffen nach Talent"', 'type: rule', 'tags:', '  - kampf', '---', '', '## Waffen nach Talent', ''];
  for (const [group, profiles] of groups) {
    const anchor = createHash('sha256').update(group.normalize('NFC')).digest('hex').slice(0, 16);
    lines.push('<a id="talent-' + anchor + '"></a>', '', '### ' + escapeCell(group), '',
      '| **Waffenname** | **TP** | **RW** | **WM** | **Härte** | **Eigenschaften** |',
      '| --- | --- | --- | --- | --- | --- |', ...profiles.values(), '');
  }
  return { markdown: lines.join('\n'), report: { groups: [...groups.keys()], weapons, skipped },
    snapshot: { version: 1, weapons: profiles, skipped } };
}

async function main() {
  const { values: options } = parseArgs({ options: {
    input: { type: 'string' }, output: { type: 'string' }, report: { type: 'string' }, snapshot: { type: 'string' }
  } });
  if (!options.output || !options.report) throw new Error('--output und --report erforderlich');
  let data;
  if (options.input) data = JSON.parse(fs.readFileSync(options.input, 'utf8'));
  else {
    const key = process.env.GOOGLE_SHEETS_API_KEY;
    if (!key) throw new Error('GOOGLE_SHEETS_API_KEY fehlt');
    const id = process.env.WEAPON_SHEET_ID || '18-27JvW_Qo6rTuaPEtvokab9mz6759LjlgNixLWI-_E';
    const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(id) +
      '/values/' + encodeURIComponent('Gegenstände!A:I') + '?valueRenderOption=FORMATTED_VALUE', {
      headers: { 'X-Goog-Api-Key': key }, signal: AbortSignal.timeout(30000), redirect: 'error'
    });
    if (!response.ok) throw new Error('Google Sheets HTTP ' + response.status);
    data = await response.json();
  }
  const { markdown, report, snapshot } = generate(data);
  fs.mkdirSync(path.dirname(options.report), { recursive: true });
  if (options.snapshot) fs.mkdirSync(path.dirname(options.snapshot), { recursive: true });
  fs.writeFileSync(options.output, markdown);
  fs.writeFileSync(options.report, JSON.stringify(report, null, 2) + '\n');
  if (options.snapshot) fs.writeFileSync(options.snapshot, JSON.stringify(snapshot, null, 2) + '\n');
}

module.exports = { generate };
if (require.main === module) main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
