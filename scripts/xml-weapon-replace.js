'use strict';

const { parseDatabase, escapeXml } = require('./xml-database');

const attributeName = /^[\p{L}_:][\p{L}\p{N}_.:\-\u00b7\u0300-\u036f]*$/u;

function replaceWeapons(xml, newWeapons) {
  if (!Array.isArray(newWeapons) || !newWeapons.length) {
    throw new Error('Leere Waffenliste darf die XML nicht ersetzen');
  }
  const seen = new Set();
  const rendered = newWeapons.map(weapon => {
    if (!weapon || !weapon.fields || typeof weapon.fields !== 'object' ||
        typeof weapon.fields.name !== 'string' || !weapon.fields.name.trim() ||
        typeof weapon.text !== 'string') throw new Error('Ungültiger Waffeneintrag');
    const key = weapon.fields.name.normalize('NFC').trim().toLocaleLowerCase('de-DE');
    if (seen.has(key)) throw new Error('Doppelter Waffenname: ' + weapon.fields.name);
    seen.add(key);
    const attrs = Object.entries(weapon.fields).map(([name, value]) => {
      if (!attributeName.test(name) || typeof value !== 'string') throw new Error('Ungültiges Waffenattribut');
      return name + '="' + escapeXml(value, true) + '"';
    }).join(' ');
    return '<Waffe ' + attrs + '>' + escapeXml(weapon.text) + '</Waffe>';
  });
  const old = parseDatabase(xml).entries.filter(entry => entry.type === 'Waffe');
  const newline = xml.includes('\r\n') ? '\r\n' : '\n';
  const first = old[0];
  if (!first) throw new Error('Keine vorhandenen Waffeneinträge als Einfügeposition');
  const indent = xml.slice(xml.lastIndexOf('\n', first.start - 1) + 1, first.start);
  const separator = newline + (/^[ \t]*$/u.test(indent) ? indent : '');
  let result = xml;
  for (let i = old.length - 1; i >= 0; i--) {
    let start = old[i].start, end = old[i].end;
    if (i > 0) {
      const lineStart = xml.lastIndexOf('\n', start - 1) + 1;
      const nextLine = xml.indexOf('\n', end);
      const lineEnd = nextLine < 0 ? xml.length : nextLine;
      if (/^[ \t]*$/u.test(xml.slice(lineStart, start)) &&
          /^[ \t\r]*$/u.test(xml.slice(end, lineEnd)) && nextLine >= 0) {
        start = lineStart;
        end = nextLine + 1;
      }
    }
    result = result.slice(0, start) + (i === 0 ? rendered.join(separator) : '') + result.slice(end);
  }
  const parsed = parseDatabase(result).entries.filter(entry => entry.type === 'Waffe');
  if (parsed.length !== newWeapons.length || parsed.some((entry, i) =>
    entry.name !== newWeapons[i].fields.name || entry.text !== newWeapons[i].text)) {
    throw new Error('Erzeugte Waffen stimmen nach dem XML-Lesen nicht überein');
  }
  return result;
}

module.exports = { replaceWeapons };
