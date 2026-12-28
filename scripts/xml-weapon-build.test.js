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
