'use strict';

// Non-destructive XML scanner for Sephrasto rule databases. It never loads an
// external entity and retains the original byte-equivalent JS string. Changes
// replace one existing value span, leaving all unrelated text untouched.
const NAME = /^[\p{L}_:][\p{L}\p{N}_.:\-\u00b7\u0300-\u036f]*$/u;
const SAFE_TYPES = new Set(['Vorteil', 'Fertigkeit', 'Talent', 'Waffe', 'ÜbernatürlicheFertigkeit', 'Regel']);
const FORBIDDEN_FIELDS = new Set(['name', 'script', 'scriptPrio', 'scriptOnlyFirst']);

function validCharacters(value) {
  for (const char of value) {
    const c = char.codePointAt(0);
    if (!(c === 9 || c === 10 || c === 13 || (c >= 32 && c <= 0xd7ff) || (c >= 0xe000 && c <= 0xfffd) || (c >= 0x10000 && c <= 0x10ffff))) {
      throw new Error('Ungültiges XML-Zeichen');
    }
  }
}

function decodeEntities(value) {
  return value.replace(/&([^;]*);|&/g, (whole, entity) => {
    const known = {amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", nbsp:'\u00a0'};
    if (entity && Object.hasOwn(known, entity)) return known[entity];
    if (entity && /^#(?:[0-9]+|x[0-9a-fA-F]+)$/.test(entity)) {
      const code = entity[1] === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      if (code > 0x10ffff) throw new Error('Ungültige numerische XML-Entity');
      const decoded = String.fromCodePoint(code);
      validCharacters(decoded);
      return decoded;
    }
    throw new Error(`Nicht unterstützte XML-Entity: ${whole}`);
  });
}

function escapeXml(value, attribute = false) {
  if (typeof value !== 'string') throw new TypeError('XML-Wert muss eine Zeichenkette sein');
  validCharacters(value);
  const escaped = value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return attribute ? escaped.replace(/"/g, '&quot;') : escaped;
}

function scanEnd(xml, from, doctype = false) {
  let quote = null, brackets = 0;
  for (let i = from; i < xml.length; i++) {
    const ch = xml[i];
    if (quote) { if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (doctype && ch === '[') brackets++;
    if (doctype && ch === ']') brackets--;
    if (brackets < 0) throw new Error('Ungültige DOCTYPE-Deklaration');
    if (ch === '>' && brackets === 0) return i + 1;
  }
  throw new Error('Unvollständiges XML-Tag');
}

function parseOpening(xml, start, end) {
  const raw = xml.slice(start, end);
  const match = /^<([^\s/>]+)/u.exec(raw);
  if (!match || !NAME.test(match[1])) throw new Error('Ungültiger XML-Elementname');
  let i = match[0].length;
  const attrs = Object.create(null);
  let selfClosing = false;
  while (i < raw.length) {
    const spaces = /^\s*/u.exec(raw.slice(i))[0]; i += spaces.length;
    if (raw.startsWith('/>', i)) { selfClosing = true; i += 2; break; }
    if (raw[i] === '>') { i++; break; }
    if (!spaces.length) throw new Error('Fehlender Abstand zwischen XML-Attributen');
    const attr = /^([^\s=/>]+)\s*=\s*(["'])/u.exec(raw.slice(i));
    if (!attr || !NAME.test(attr[1]) || Object.hasOwn(attrs, attr[1])) throw new Error('Ungültiges oder doppeltes XML-Attribut');
    i += attr[0].length;
    const valueStart = i;
    const valueEnd = raw.indexOf(attr[2], i);
    if (valueEnd < 0) throw new Error('Unvollständiges XML-Attribut');
    const value = raw.slice(valueStart, valueEnd);
    if (value.includes('<')) throw new Error('Ungültiges XML-Attribut');
    attrs[attr[1]] = {value: decodeEntities(value), start: start + valueStart, end: start + valueEnd, quote: attr[2]};
    i = valueEnd + 1;
  }
  if (i !== raw.length) throw new Error('Ungültiges XML-Tagende');
  return {type: match[1], attributes: attrs, start, openEnd: end, selfClosing, hasChildren: false};
}

function parseDatabase(xml) {
  if (typeof xml !== 'string') throw new TypeError('XML muss eine Zeichenkette sein');
  validCharacters(xml);
  const entries = [], stack = [];
  let i = 0, roots = 0, doctypeSeen = false;
  while (i < xml.length) {
    if (xml[i] !== '<') {
      const next = xml.indexOf('<', i);
      const end = next < 0 ? xml.length : next;
      const text = xml.slice(i, end);
      if (!stack.length && text.replace(/^\ufeff/, '').trim()) throw new Error('Text außerhalb des Wurzelelements');
      decodeEntities(text);
      i = end; continue;
    }
    if (xml.startsWith('<!--', i)) {
      const end = xml.indexOf('-->', i + 4);
      if (end < 0 || xml.slice(i + 4, end).includes('--')) throw new Error('Ungültiger XML-Kommentar');
      if (stack.length) stack[stack.length - 1].hasChildren = true;
      i = end + 3; continue;
    }
    if (xml.startsWith('<![CDATA[', i)) {
      const end = xml.indexOf(']]>', i + 9);
      if (end < 0 || !stack.length) throw new Error('Ungültiger CDATA-Abschnitt');
      stack[stack.length - 1].hasChildren = true;
      i = end + 3; continue;
    }
    if (xml.startsWith('<?', i)) {
      const end = xml.indexOf('?>', i + 2);
      if (end < 0) throw new Error('Ungültige XML-Verarbeitungsanweisung');
      if (stack.length) stack[stack.length - 1].hasChildren = true;
      i = end + 2; continue;
    }
    if (xml.startsWith('<!DOCTYPE', i)) {
      if (doctypeSeen || roots || stack.length) throw new Error('Ungültige DOCTYPE-Position');
      const end = scanEnd(xml, i + 9, true);
      const declaration = xml.slice(i, end);
      // The one existing internal entity is allowed; other entity declarations
      // are rejected so a downstream parser cannot access the filesystem/network.
      if (/\b(?:SYSTEM|PUBLIC)\b/i.test(declaration) || /<!ENTITY\s+(?!nbsp\s+["']&#160;["']\s*>)/i.test(declaration)) throw new Error('Externe oder unbekannte XML-Entities sind nicht erlaubt');
      doctypeSeen = true; i = end; continue;
    }
    if (xml.startsWith('<!', i)) throw new Error('Nicht unterstützte XML-Deklaration');
    if (xml.startsWith('</', i)) {
      const end = scanEnd(xml, i + 2);
      const close = /^<\/([^\s>]+)\s*>$/u.exec(xml.slice(i, end));
      const current = stack.pop();
      if (!close || !current || close[1] !== current.type) throw new Error('Nicht übereinstimmendes XML-Endtag');
      current.contentEnd = i;
      current.end = end;
      if (stack.length === 1 && current.attributes.name) entries.push(current);
      i = end; continue;
    }
    const end = scanEnd(xml, i + 1);
    const node = parseOpening(xml, i, end);
    if (!stack.length) {
      if (++roots !== 1 || node.type !== 'Datenbank') throw new Error('XML benötigt genau ein Datenbank-Wurzelelement');
    } else stack[stack.length - 1].hasChildren = true;
    if (node.selfClosing) {
      node.contentEnd = node.openEnd; node.end = end;
      if (stack.length === 1 && node.attributes.name) entries.push(node);
    } else stack.push(node);
    i = end;
  }
  if (stack.length || roots !== 1) throw new Error('Unvollständige XML-Datenbank');
  for (const entry of entries) {
    entry.name = entry.attributes.name.value;
    entry.text = entry.selfClosing || entry.hasChildren ? null : decodeEntities(xml.slice(entry.openEnd, entry.contentEnd));
    entry.fields = Object.fromEntries(Object.entries(entry.attributes).map(([key, attr]) => [key, attr.value]));
  }
  return {entries};
}

function updateEntry(xml, {type, name, field, value}) {
  if (!SAFE_TYPES.has(type) || typeof name !== 'string' || !name || typeof field !== 'string') throw new Error('Ungültiger oder nicht unterstützter XML-Eintrag');
  if (FORBIDDEN_FIELDS.has(field) || /script/i.test(field)) throw new Error('Namen und Skripte werden nicht automatisch geändert');
  const matches = parseDatabase(xml).entries.filter(entry => entry.type === type && entry.name === name);
  if (matches.length !== 1) throw new Error(`XML-Zuordnung für ${type} ${name} ist nicht eindeutig (${matches.length})`);
  const entry = matches[0];
  let start, end, replacement;
  if (field === 'text') {
    if (entry.selfClosing || entry.hasChildren) throw new Error('XML-Inhalt kann nicht sicher ersetzt werden');
    start = entry.openEnd; end = entry.contentEnd; replacement = escapeXml(value);
  } else {
    const attr = entry.attributes[field];
    if (!attr) throw new Error(`XML-Attribut ${field} existiert nicht`);
    start = attr.start; end = attr.end; replacement = escapeXml(value, attr.quote === '"');
    if (attr.quote === "'") replacement = replacement.replace(/'/g, '&apos;');
  }
  const updated = xml.slice(0, start) + replacement + xml.slice(end);
  parseDatabase(updated);
  return updated;
}

module.exports = {parseDatabase, updateEntry, decodeEntities, escapeXml};
