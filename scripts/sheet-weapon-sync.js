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

function propertyDefinitions(source) {
  source ??= fs.readFileSync(path.join(__dirname, '../vault/rules/06_kampf/waffen/Waffen.md'), 'utf8');
  const definitions = new Map();
  const pattern = /<a id="(wf-[^"]+)"><\/a>\s*\*\*([^*\r\n]+?):\*\*/gu;
  for (const [, anchor, label] of source.matchAll(pattern)) {
    const key = propertyKey(label);
    if (!key) continue;
    definitions.set(key, definitions.has(key) ? null : anchor);
  }
  if (!definitions.size) throw new Error('Keine Waffeneigenschaften gefunden');
  return definitions;
}

function propertyKey(value) {
  const text = value.trim();
  const open = text.indexOf('(');
  if (open !== -1) {
    const name = text.slice(0, open).trim();
    if (!name || /[():]/u.test(name)) return null;
    let depth = 0;
    for (let i = open; i < text.length; i++) {
      if (text[i] === '(') depth++;
      else if (text[i] === ')' && --depth < 0) return null;
      if (depth === 0 && text.slice(i + 1).trim()) return null;
    }
    return depth === 0 ? name.normalize('NFC').toLocaleLowerCase('de') : null;
  }
  const match = /^([^():]+?)(?:\s*:\s*[^()]+)?\s*$/u.exec(text);
  return match ? match[1].trim().normalize('NFC').toLocaleLowerCase('de') : null;
}

function generate({ values, skills, definitionsSource }) {
  if (!Array.isArray(values) || !Array.isArray(values[1]) ||
      !header.every((field, i) => {
        const actual = String(values[1][i] ?? '').trim();
        return i === 2 ? /^(?:#|k[\s-]+wert)$/iu.test(actual) : actual === field;
      })) {
    throw new Error('Ungültiger Tabellenkopf in Gegenstände!A2:I2');
  }
  const groups = new Map();
  const skipped = [];
  const unknownProperties = [];
  const definitions = propertyDefinitions(definitionsSource);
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
    const renderedProperties = properties.map(property => {
      const anchor = definitions.get(propertyKey(property));
      if (anchor) return '[' + escapeCell(property) + '](Waffen.md#' + anchor + ')';
      unknownProperties.push({ row: index + 1, name, property });
      return escapeCell(property);
    });
    const fields = [k, tp || '-', rw, wm, hardness].map(escapeCell);
    fields.push(renderedProperties.join(', '));
    groups.get(group).set(key, '| **' + escapeCell(name) + '** | ' + fields.join(' | ') + ' |');
    const skill = String(skills?.[index]?.[0] ?? '').trim();
    const xmlExcluded = !skill || /\/|\bpassend(?:e|er|es)?\b/iu.test(skill);
    profiles.push({ row: index + 1, talent: group, name, k, tp, rw, lz, wm, haerte: hardness, eigenschaften: modifiers,
      skill, ...(xmlExcluded ? { xmlExcluded: true } : {}) });
    weapons++;
  }
  if (!weapons) throw new Error('Keine verwendbaren Waffenprofile');
  const lines = ['---', 'id: rule.kampf.waffen.waffen-nach-talent', 'title: "Waffen nach Talent"', 'type: rule', 'tags:', '  - kampf', '---', '', '## Waffen nach Talent', ''];
  for (const [group, profiles] of groups) {
    const anchor = createHash('sha256').update(group.normalize('NFC')).digest('hex').slice(0, 16);
    lines.push('<a id="talent-' + anchor + '"></a>', '', '### ' + escapeCell(group), '',
      '| **Waffenname** | **K** | **TP** | **RW** | **WM** | **Härte** | **Eigenschaften** |',
      '| --- | --- | --- | --- | --- | --- | --- |', ...profiles.values(), '');
  }
  return { markdown: lines.join('\n'), report: { groups: [...groups.keys()], weapons, skipped, unknownProperties },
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
    const query = new URLSearchParams({ valueRenderOption: 'FORMATTED_VALUE' });
    query.append('ranges', 'Gegenstände!A:I');
    query.append('ranges', 'Gegenstände!BZ:BZ');
    const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(id) +
      '/values:batchGet?' + query, {
      headers: { 'X-Goog-Api-Key': key }, signal: AbortSignal.timeout(30000), redirect: 'error'
    });
    if (!response.ok) throw new Error('Google Sheets HTTP ' + response.status);
    const result = await response.json();
    if (!Array.isArray(result.valueRanges) || result.valueRanges.length !== 2 ||
        !/!A(?:1)?:I(?:\d+)?$/u.test(result.valueRanges[0].range || '') ||
        !/!BZ(?:1)?:BZ(?:\d+)?$/u.test(result.valueRanges[1].range || '') ||
        result.valueRanges[1].values?.[1]?.[0]?.trim() !== 'Fertigkeit')
      throw new Error('Ungültige Sheet-Antwort für A–I und BZ');
    data = { values: result.valueRanges[0].values, skills: result.valueRanges[1].values };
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
