'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildWeapons } = require('./xml-weapon-build');
const profile = {row:3, name:'Lasso', talent:'Kurze Wurfwaffen', skill:'Wurfwaffen', k:'8', tp:'', rw:'4', wm:'0', lz:'', haerte:'2', eigenschaften:'Umklammern (-2; 12); Leicht(4)'};
const snapshot = {version:1, weapons:[profile], skipped:[]};
test('Schadensfreie Waffe hinzufügen und veraltete Waffe entfernen', () => {
  const old = {type:'Waffe', name:'Alt', fields:{name:'Alt'}};
  const result = buildWeapons([old], snapshot);
  assert.deepEqual(result.removed, [old]);
  assert.equal(result.weapons[0].fields.würfel, '0');
  assert.equal(result.weapons[0].fields.kampfstile, '');
  assert.equal(result.weapons[0].text, 'Umklammern (-2; 12), Leicht(4)');
});
test('Fehlerhafte Fertigkeiten und unvollständige Quellen verhindern den Austausch', () => {
  for (const skill of ['', '#REF!']) {
    assert.throws(() => buildWeapons([], {...snapshot, weapons:[profile, {...profile, row:4, skill, xmlExcluded:true}]}), /Fertigkeit/);
  }
  assert.throws(() => buildWeapons([], {...snapshot, skipped:[{row:4,name:'X',reason:'Fehler'}]}), /Unvollständig/);
});

test('Ladezeiten werden einheitlich übertragen und Widersprüche gemeldet', () => {
  for (const lz of ['x', '1KR', '1kr', '2KR']) {
    const result = buildWeapons([], {...snapshot, weapons:[{...profile, lz, eigenschaften:'Leicht(4)'}]});
    assert.equal(result.weapons[0].text, 'Leicht(4), Ladezeit (1KR)');
    if (lz === '2KR') assert.match(result.issues.join('\n'), /Lasso.*Zeile 3.*2KR.*Ladezeit \(1KR\)/u);
    else assert.deepEqual(result.issues, []);
  }
  const noReload = buildWeapons([], {...snapshot, weapons:[{...profile, lz:'', eigenschaften:'Leicht(4)'}]});
  assert.equal(noReload.weapons[0].text, 'Leicht(4)');
  for (const invalid of ['unbekannt', '0KR', '1 Aktion'])
    assert.throws(() => buildWeapons([], {...snapshot, weapons:[{...profile, lz:invalid}]}), /Ladezeit nicht übertragbar/u);
});

test('Bestehende Ladezeit wird nicht dupliziert und andere Eigenschaften bleiben erhalten', () => {
  const result = buildWeapons([], {...snapshot, weapons:[{...profile, lz:'1KR', eigenschaften:'Leicht(4); Ladezeit; Ladezeit (1KR)'}]});
  assert.equal(result.weapons[0].text, 'Leicht(4), Ladezeit (1KR)');
  assert.deepEqual(result.issues, []);
  const conflict = buildWeapons([], {...snapshot, weapons:[{...profile, lz:'1KR', eigenschaften:'Ladezeit (2KR); Leicht(4)'}]});
  assert.equal(conflict.weapons[0].text, 'Leicht(4), Ladezeit (1KR)');
  assert.match(conflict.issues.join('\n'), /Eigenschaft Ladezeit \(2KR\)/u);
});

test('Ladezeitanpassung erhält bestehende XML-Felder und Kampfstile', () => {
  const entry = {type:'Waffe', name:'Lasso', fields:{name:'Lasso', fertigkeit:'Wurfwaffen', talent:'Kurze Wurfwaffen', lz:'7', kampfstile:'Stil', custom:'bleibt'}, text:'Alt'};
  const result = buildWeapons([entry], {...snapshot, weapons:[{...profile, lz:'1KR'}]});
  assert.equal(result.weapons[0].fields.lz, '7');
  assert.equal(result.weapons[0].fields.kampfstile, 'Stil');
  assert.equal(result.weapons[0].fields.custom, 'bleibt');
  assert.ok(result.weapons[0].text.endsWith('Ladezeit (1KR)'));
});

const palm = {...profile, name:'Palmviper', talent:'Einhandhiebwaffen', skill:'Hiebwaffen',
  tp:'2W6+0', wm:'0/0', eigenschaften:'Umklammern −4; Phalanx; Fernkampfoption; Unberechenbar;'};
const palmRanged = {...profile, row:4, name:'Palmviper', eigenschaften:'Unberechenbar; Umklammern −4;'};
test('Palmviper verknüpft die eindeutige Fernkampfvariante mit ihrem XML-Namen', () => {
  for (const suffix of ['', ' (Wurfwaffe)', ' (Fernkampf)', ' (Kurze Wurfwaffen)']) {
    const result = buildWeapons([], {version:1, weapons:[palm, {...palmRanged, name:'Palmviper' + suffix}], skipped:[]});
    assert.deepEqual(result.issues, []);
    assert.ok(result.weapons[0].text.includes('Fernkampfoption(' + result.weapons[1].fields.name + ')'));
  }
});

test('Fernkampfoption verlinkt sich nicht selbst und meldet fehlende oder doppelte Ziele', () => {
  const alone = buildWeapons([], {version:1, weapons:[palm], skipped:[]});
  assert.match(alone.issues[0], /ohne Ziel/);
  const both = buildWeapons([], {version:1, weapons:[palm,
    {...palmRanged, name:'Palmviper (Wurfwaffe)'},
    {...palmRanged, row:5, name:'Palmviper (Fernkampf)', eigenschaften:'Fernkampfoption;'}], skipped:[]});
  assert.match(both.issues[0], /Mehrdeutiges/);
  assert.match(both.issues[1], /unverändert/);
  assert.equal(both.weapons[2].text, 'Fernkampfoption');
});
