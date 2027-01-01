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
  assert.ok(result.markdown.includes('[Ladezeit: x](Waffen.md#wf-ladezeit), Unbekannt, [Leicht(2)](Waffen.md#wf-leicht)'));
  assert.deepEqual(result.report.unknownProperties.map(p => p.property), ['Unbekannt', 'Unbekannt', 'Unbekannt']);
  assert.deepEqual(generate({ values }), result);
});

test('Eigenschaften verlinken Parameter und Umlaute, unbekannte Namen bleiben erhalten', () => {
  const row = ['Bögen', 'Test', ...crew.slice(2, 8), '  zweihändig ; Hilft bei (Fertigkeit); Große Waffe; Rüstungsbrechend; Leicht(2); Leichtes Gepäck; [Unbekannt]'];
  const { markdown, report, snapshot } = generate({ values: [[], header, row] });
  assert.ok(markdown.includes('[zweihändig](Waffen.md#wf-zweihandig)'));
  assert.ok(markdown.includes('[Hilft bei (Fertigkeit)](Waffen.md#wf-hilftbei)'));
  assert.ok(markdown.includes('[Große Waffe](Waffen.md#wf-grossewaffe)'));
  assert.ok(markdown.includes('[Rüstungsbrechend](Waffen.md#wf-rustungsbrechend)'));
  assert.ok(markdown.includes('Leichtes Gepäck, \\[Unbekannt\\]'));
  assert.deepEqual(report.unknownProperties.map(p => p.property), ['Leichtes Gepäck', '[Unbekannt]']);
  assert.equal(snapshot.weapons[0].eigenschaften, row[8].trim());
});

test('Fernkampfoptionen mit verschachteltem Waffennamen verlinken die Eigenschaft', () => {
  const value = 'Fernkampfoption (Borndorn (Fernkampf))';
  const row = ['Dolche', 'Borndorn', ...crew.slice(2, 8), value];
  const { markdown, report, snapshot } = generate({ values: [[], header, row] });
  assert.ok(markdown.includes('[Fernkampfoption (Borndorn (Fernkampf))](Waffen.md#wf-fernkampfoption)'));
  assert.deepEqual(report.unknownProperties, []);
  assert.equal(snapshot.weapons[0].eigenschaften, value);
  for (const invalid of ['Fernkampfoption (Borndorn (Fernkampf)', 'Fernkampfoption (Borndorn) Rest', 'Fernkampfoption (Borndorn))']) {
    const result = generate({ values: [[], header, ['Dolche', 'Test', ...crew.slice(2, 8), invalid]] });
    assert.deepEqual(result.report.unknownProperties.map(item => item.property), [invalid]);
  }
});

test('Magazinkapazität bleibt sichtbar und verweist auf die Waffeneigenschaft', () => {
  for (const value of ['Magazin(10 Bolzen)', 'Magazin(2 Kugeln)']) {
    const row = ['Armbrüste', 'Test', ...crew.slice(2, 8), value];
    const { markdown, report, snapshot } = generate({ values: [[], header, row] });
    assert.ok(markdown.includes(`[${value}](Waffen.md#wf-magazin)`));
    assert.deepEqual(report.unknownProperties, []);
    assert.equal(snapshot.weapons[0].eigenschaften, value);
  }
});

test('Mehrdeutige Definitionen und unvollständige Parameter bleiben unverlinkt', () => {
  const definitionsSource = [
    '<a id="wf-leicht"></a>\n\n**Leicht:** Text',
    '<a id="wf-leicht-zwei"></a>\n\n**LEICHT:** Text',
    '<a id="wf-leicht-drei"></a>\n\n**Leicht (X):** Text',
    '<a id="wf-ladezeit"></a>\n\n**Ladezeit:** Text'
  ].join('\n');
  const row = ['Bögen', 'Test', ...crew.slice(2, 8), 'Leicht(2); Ladezeit: x; Ladezeit extra; Ladezeit(2) Rest; Ladezeit(2'];
  const { markdown, report } = generate({ values: [[], header, row], definitionsSource });
  assert.ok(markdown.includes('Leicht(2), [Ladezeit: x](Waffen.md#wf-ladezeit), Ladezeit extra, Ladezeit(2) Rest, Ladezeit(2'));
  assert.deepEqual(report.unknownProperties.map(p => p.property),
    ['Leicht(2)', 'Ladezeit extra', 'Ladezeit(2) Rest', 'Ladezeit(2']);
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
