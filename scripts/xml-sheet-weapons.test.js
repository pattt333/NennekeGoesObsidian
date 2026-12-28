'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { validateSnapshot, matchWeapons } = require('./xml-sheet-weapons');

const weapon = (row, name, talent) => ({ row, name, talent, k: '10', tp: '2W6', rw: '1', lz: '', wm: '0/0', haerte: '10', eigenschaften: 'Leicht(2)' });
const entry = (name, talent, type = 'Waffe') => ({ type, name, fields: { talent } });
const snapshot = weapons => ({ version: 1, weapons, skipped: [] });

test('Name und Talent bestimmen die Zuordnung einschließlich Varianten und Sonderzeichen', () => {
  const weapons = [weapon(3, 'Bogen & Pfeil', 'Bögen'), weapon(4, 'Bogen & Pfeil', 'Armbrüste'), weapon(5, 'Crew (Fernkampf)', 'Schleudern')];
  const entries = [entry('Bogen & Pfeil', 'Armbrüste'), entry('Bogen & Pfeil', 'Bögen'), entry('Crew (Fernkampf)', 'Schleudern'), entry('Bogen & Pfeil', 'Bögen', 'Talent')];
  const result = matchWeapons(entries, snapshot(weapons));
  assert.equal(result.matched.length, 3);
  assert.equal(result.matched[0].entry, entries[1]);
  assert.equal(result.xmlOnly.length, 0);
  assert.equal(result.sheetOnly.length, 0);
});

test('Doppelte und abweichende Talente sowie Sammelgruppen bleiben offen', () => {
  const weapons = [weapon(3, 'A', 'Bögen'), weapon(4, 'A', 'Bögen'), weapon(5, 'B', 'Alle Nahkampftalente'), weapon(6, 'C', 'Bögen + Armbrüste'), weapon(7, 'D', 'Bögen')];
  const entries = [entry('A', 'Bögen'), entry('B', 'Nahkampf'), entry('C', 'Bögen'), entry('D', 'Armbrüste')];
  const result = matchWeapons(entries, snapshot(weapons));
  assert.equal(result.matched.length, 0);
  assert.equal(result.ambiguous.length, 1);
  assert.equal(result.sheetOnly.length, 3);
  assert.equal(result.xmlOnly.length, 3);
});

test('Doppelte XML-Einträge werden nicht ausgewählt', () => {
  const result = matchWeapons([entry('A', 'Bögen'), entry('A', 'Bögen')], snapshot([weapon(3, 'A', 'Bögen')]));
  assert.equal(result.matched.length, 0);
  assert.equal(result.ambiguous[0].entries.length, 2);
});

test('Übersprungene Zeile mit gleichem Namen verhindert die Zuordnung', () => {
  const data = snapshot([weapon(3, 'Jagdhund', 'Tiere')]);
  data.skipped.push({ row: 4, name: 'Jagdhund', reason: 'Name innerhalb der Talentgruppe doppelt' });
  const result = matchWeapons([entry('Jagdhund', 'Tiere')], data);
  assert.equal(result.matched.length, 0);
  assert.equal(result.ambiguous.length, 1);
  assert.deepEqual(result.skipped, data.skipped);
});

test('Defekte und leere Snapshots werden zurückgewiesen, Hinweise bleiben erhalten', () => {
  for (const bad of [null, {}, { version: 2, weapons: [], skipped: [] }, snapshot([]), snapshot([{ ...weapon(3, 'A', 'Bögen'), wm: null }]), snapshot([weapon(3, 'A', 'Bögen'), weapon(3, 'B', 'Bögen')])]) {
    assert.throws(() => validateSnapshot(bad), /Snapshot/);
  }
  const data = snapshot([weapon(3, 'A', 'Bögen')]);
  data.skipped.push({ row: 4, name: 'B', reason: 'Doppelt' });
  assert.deepEqual(matchWeapons([], data).skipped, data.skipped);
});
