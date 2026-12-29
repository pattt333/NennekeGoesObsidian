'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { generate } = require('./sheet-weapon-sync');

const header = ['Kampffertigkeit(Anwendungsgebiet)', 'Name', '#', 'TP', 'RW', 'LZ', 'AT/PA', 'Härte', 'Modifikatoren'];
const crew = ['Alle Nahkampftalente', 'Crew', '12', '3W6+2', '1', 'x', '0/0', '10', 'Unbekannt; Leicht(2);'];

test('Talentvarianten, Formelergebnisse, Ladezeit und Fehler im selben Snapshot', () => {
  const values = [[], header, crew, ['Bögen', 'Crew', ...crew.slice(2)], ['Bögen', 'Crew (Fernkampf)', ...crew.slice(2)],
    crew, ['Bögen', 'Defekt', '#REF!', ...crew.slice(3)], ['', '', '0', '', '-', '', '0/0', '10']];
  const result = generate({ values });
  assert.equal(result.report.weapons, 3);
  assert.equal(result.snapshot.version, 1);
  assert.deepEqual(result.snapshot.weapons[0], {
    row: 3, talent: 'Alle Nahkampftalente', name: 'Crew', k: '12', tp: '3W6+2',
    rw: '1', lz: 'x', wm: '0/0', haerte: '10', eigenschaften: 'Unbekannt; Leicht(2);',
    skill: '', xmlExcluded: true
  });
  assert.deepEqual(result.snapshot.skipped, result.report.skipped);
  assert.deepEqual(result.report.skipped.map(item => item.row), [6, 7]);
  assert.match(result.markdown, /\*\*Crew\*\* \| 12 \| 3W6\+2/);
  assert.match(result.markdown, /\*\*Crew \(Fernkampf\)\*\* \| 12 \|/);
  assert.match(result.markdown, /Ladezeit: x, Unbekannt, Leicht\(2\)/);
  assert.deepEqual(generate({ values }), result);
});

test('Fertigkeit aus BZ bleibt zeilengenau und beeinflusst PDF nicht', () => {
  const values = [[], header, crew, ['Bögen', 'Bogen', ...crew.slice(2)], ['Dolche', 'Dolch', ...crew.slice(2)]];
  const skills = [[], ['Fertigkeit'], ['Passende Nahkampffertigkeit'], ['Schusswaffen / Wurfwaffen'], ['Klingenwaffen']];
  const { snapshot, markdown } = generate({ values, skills });
  assert.deepEqual(snapshot.weapons.map(w => [w.row, w.skill, Boolean(w.xmlExcluded)]),
    [[3, skills[2][0], true], [4, skills[3][0], true], [5, skills[4][0], false]]);
  assert.equal(markdown, generate({ values }).markdown);
});

test('Leere und falsch beschriftete Quellen scheitern vor der Ausgabe', () => {
  assert.throws(() => generate({ values: [[], header] }), /Keine verwendbaren/);
  assert.throws(() => generate({ values: [[], header.slice(1), crew] }), /Tabellenkopf/);
});

test('Spalte C akzeptiert den neuen K-Wert-Kopf und den bisherigen Kopf', () => {
  const expected = generate({ values: [[], header, crew] });
  for (const label of ['K Wert', 'k wert', 'K-Wert']) {
    const updated = [...header];
    updated[2] = label;
    assert.deepEqual(generate({ values: [[], updated, crew] }), expected);
  }
  const invalid = [...header];
  invalid[2] = 'RW';
  assert.throws(() => generate({ values: [[], invalid, crew] }), /Tabellenkopf/);
});
