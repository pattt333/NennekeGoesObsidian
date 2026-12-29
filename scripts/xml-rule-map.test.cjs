'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { extractVaultRules, buildCandidateIndex, findCandidates } = require('./xml-rule-map.cjs');

const entries = extractVaultRules(path.join(__dirname, '..'));
const index = buildCandidateIndex(entries);
const one = (type, name) => {
  const found = findCandidates(index, type, name);
  assert.equal(found.length, 1, `${type}: ${name}`);
  return found[0];
};

test('one multi-level advantage resolves to separate candidates without inventing level-specific rules', () => {
  const first = one('Vorteil', 'Einkommen I');
  const fourth = one('Vorteil', 'Einkommen IV');
  assert.equal(first.sourceId, fourth.sourceId);
  assert.match(first.text, /\*\*Regel:\*\*/u);
  assert.match(first.text, /5 Erfahrungspunkte pro Stufe/u);
  assert.equal(first.section, 'subsec-av-einkommen');
});

test('zusammengefasste Stufen bis VI und optionale Parameter bleiben als gemeinsame Regel erkennbar', () => {
  assert.equal(one('Vorteil', 'Glück I').text, one('Vorteil', 'Glück VI').text);
  assert.equal(one('Vorteil', 'Kulturkunde I').text, one('Vorteil', 'Kulturkunde III').text);
  assert.equal(one('Vorteil', 'Länderkunde I').text, one('Vorteil', 'Länderkunde III').text);
});

test('Manöverproben in Überschriften bleiben vom Kandidatennamen getrennt', () => {
  for (const name of ['Doppelangriff', 'Frontalangriff', 'Eisenhagel', 'Schlaghagel', 'Hinterhältiger Stoß', 'Überrennen', 'Sturmangriff', 'Schildwurf']) {
    assert.equal(one('Regel', name).name, name);
  }
});

test('table benefits and skill talents retain context', () => {
  const shield = one('Vorteil', 'Schildkampf II');
  assert.equal(shield.fields.kosten, 40);
  assert.match(shield.fields.tableContext, /Attribut 6.*40EP/u);
  assert.match(shield.text, /erste VT in einer KR/u);
  const magic = one('Vorteil', 'Flexible Magie');
  assert.equal(magic.fields.kosten, 40);
  assert.match(magic.fields.tableContext, /Attribut 6 Zauberer I 40EP/u);
  assert.equal(one('Vorteil', 'Inspirierender Angriff').fields.kosten, 40);
  const talent = one('Talent', 'Alchymie');
  assert.equal(talent.fields.fertigkeit, 'Arkane Künste');
  assert.match(talent.text, /Tränke/u);
  const combatTalent = one('Talent', 'Einhandhiebwaffen');
  assert.equal(combatTalent.fields.nameOnly, true);
  assert.equal(combatTalent.text, 'Einhandhiebwaffen');
});

test('weapon fields and type-specific maneuver names are extracted', () => {
  const weapon = one('Waffe', 'Brabakbengel');
  assert.equal(weapon.fields.k, 12);
  assert.equal(weapon.fields.tp, '2W6+1');
  assert.equal(weapon.fields.wm, '0/0');
  assert.equal(weapon.fields.kategorie, 'Einhandhiebwaffen');
  const maneuver = one('Regel', 'Ausweichen');
  assert.equal(maneuver.section, 'subsubsec-ausweichen');
  assert.doesNotMatch(maneuver.text, /subsubsec-binden/u);
});

test('Waffenprofile mit und ohne K-Wert werden erkannt', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nenneke-weapon-map-'));
  try {
    const folder = path.join(dir, 'vault', 'rules', '06_kampf', 'waffen');
    fs.mkdirSync(folder, {recursive:true});
    fs.writeFileSync(path.join(folder, 'Test.md'), '---\nid: rule.test\n---\n\n| **Waffenname** | **TP** | **RW** | **WM** | **Härte** | **Eigenschaften** |\n| --- | --- | --- | --- | --- | --- |\n| **Schwerter** | | | | | |\n| **Alte Klinge** | 1W6 | 1 | 0/0 | 8 | |\n| **Neue Klinge (K12)** | 2W6 | 2 | 0/0 | 10 | |\n');
    const found = extractVaultRules(dir).filter(x => x.type === 'Waffe');
    assert.deepEqual(found.map(x => [x.name, x.fields.k]), [['Alte Klinge', null], ['Neue Klinge', 12]]);
  } finally { fs.rmSync(dir, {recursive:true, force:true}); }
});

test('normalization preserves collisions and never matches another type', () => {
  const local = buildCandidateIndex([
    { type: 'Regel', name: 'Probe', id: 1 },
    { type: 'Regel', name: 'probe', id: 2 },
    { type: 'Vorteil', name: 'Probe', id: 3 }
  ]);
  assert.deepEqual(findCandidates(local, 'Regel', '  PROBE ').map(e => e.id), [1, 2]);
  assert.deepEqual(findCandidates(local, 'Talent', 'Probe'), []);
});

test('Talenttabellen übernehmen ihre Überschrift als Waffenkategorie', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nenneke-talent-map-'));
  try {
    const folder = path.join(dir, 'vault', 'rules', '06_kampf', 'waffen');
    fs.mkdirSync(folder, {recursive:true});
    const header = '| **Waffenname** | **TP** | **RW** | **WM** | **Härte** | **Eigenschaften** |\n| --- | --- | --- | --- | --- | --- |\n';
    fs.writeFileSync(path.join(folder, 'Waffen_nach_Talent.md'), '---\nid: rule.test\n---\n\n## Waffen nach Talent\n\n### Bögen\n\n' + header + '| **Bogen (K10)** | 2W6 | 4 | 0/0 | 10 | Leicht |\n\n### Armbrüste\n\n' + header + '| **Armbrust** | 2W6 | 5 | 0/0 | 9 | |\n\n### Unbewaffnet\n\n' + header + '| **Faust (K2,5)** | 1W6 | 0 | 0/0 | 5 | |\n');
    const found = extractVaultRules(dir).filter(x => x.type === 'Waffe');
    assert.deepEqual(found.map(x => [x.name, x.fields.kategorie, x.fields.k]), [['Bogen', 'Bögen', 10], ['Armbrust', 'Armbrüste', null], ['Faust', 'Unbewaffnet', 2.5]]);
  } finally { fs.rmSync(dir, {recursive:true, force:true}); }
});

test('supernatural individual notes are available as candidates', () => {
  const spell = one('Talent', 'Serpentialis Schlangenleib');
  assert.equal(spell.fields.supernatural, true);
  assert.match(spell.text, /Waffengift.*Stufe/u);
  const antimagie = one('ÜbernatürlicheFertigkeit', 'Antimagie');
  assert.equal(antimagie.fields.partial, true);
  assert.match(antimagie.text, /Zauber während der Vorbereitung stören/u);
  const influence = one('Talent', 'Einfluss bannen');
  assert.equal(influence.section, 'subsubsec-z-einfluss');
  assert.equal(influence.fields.partial, true);
  assert.match(influence.text, /Zauber der Fertigkeit Einfluss/u);
});

test('table headings and conditions are not benefits', () => {
  const falseBenefits = entries.filter(e => e.type === 'Vorteil' && e.fields.tableContext &&
    /^(Voraussetzung|Bedingungen)$/iu.test(e.fields.tableContext));
  assert.deepEqual(falseBenefits, []);
});
