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
