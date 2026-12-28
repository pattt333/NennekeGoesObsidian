'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDatabase } = require('./xml-database');
const { replaceWeapons } = require('./xml-weapon-replace');

const original = '<?xml version="1.0"?>\r\n<Datenbank>\r\n' +
  '  <!-- vor -->\r\n  <Waffe name="Alt">Alt</Waffe>\r\n' +
  '  <Regel name="Regel">A &amp; B</Regel>\r\n' +
  '  <!-- Waffe -->\r\n  <Waffe name="Alt 2"/>\r\n' +
  '  <Einstellung name="X">script()</Einstellung>\r\n</Datenbank>';

test('ersetzt ausschließlich direkte Waffen und maskiert Attribute und Text', () => {
  const weapons = [{ fields: { name: 'Ä & "B"', talent: 'A < B' }, text: 'X & Y < Z' },
    { fields: { name: 'Neu' }, text: '' }];
  const result = replaceWeapons(original, weapons);
  const entries = parseDatabase(result).entries;
  assert.deepEqual(entries.filter(x => x.type === 'Waffe').map(x => [x.name, x.text]),
    [['Ä & "B"', 'X & Y < Z'], ['Neu', '']]);
  assert.match(result, /name="Ä &amp; &quot;B&quot;"/u);
  assert.ok(result.includes('  <!-- vor -->\r\n'));
  assert.ok(result.includes('  <Regel name="Regel">A &amp; B</Regel>\r\n  <!-- Waffe -->'));
  assert.ok(result.includes('  <Einstellung name="X">script()</Einstellung>'));
  assert.ok(!result.includes('name="Alt'));
  assert.ok(result.indexOf('name="Neu"') < result.indexOf('<Regel'));
});

test('leere, doppelte und ungültige Einträge werden vor dem Austausch abgelehnt', () => {
  assert.throws(() => replaceWeapons(original, []), /Leere Waffenliste/);
  assert.throws(() => replaceWeapons(original, [
    { fields: { name: 'A' }, text: '' }, { fields: { name: 'a' }, text: '' }
  ]), /Doppelter Waffenname/);
  assert.throws(() => replaceWeapons(original, [{ fields: { name: 'A', 'bad attr': 'x' }, text: '' }]), /attribut/i);
  assert.throws(() => replaceWeapons(original, [{ fields: { name: 'A' }, text: '\u0000' }]), /XML-Zeichen/);
});

test('wiederholter Austausch bleibt bytegleich und erhält andere XML-Zeilen', () => {
  const weapons = [{ fields: { name: 'A' }, text: 'a' }, { fields: { name: 'B' }, text: 'b' }];
  const mixed = original.replace('  <Einstellung', '  <Regel name="LF">Text</Regel>\n  <Einstellung');
  const first = replaceWeapons(mixed, weapons);
  assert.equal(replaceWeapons(first, weapons), first);
  assert.ok(first.includes('  <!-- Waffe -->\r\n'));
  assert.ok(first.includes('  <Regel name="LF">Text</Regel>\n'));
  assert.ok(first.includes('  <Einstellung name="X">script()</Einstellung>\r\n'));
});
