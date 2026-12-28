'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { weaponValues } = require('./xml-weapon-values');

test('TP und WM werden mit Vorzeichen und numerischen Werten übertragen', () => {
  assert.deepEqual(weaponValues({tp:'2W6+-1', rw:'4', haerte:'10', wm:'+1/-2'}), {
    fields:{würfel:'2', würfelSeiten:'6', plus:'-1', rw:'4', härte:'10', wm:'1', wmVt:'-2'}, issues:[]
  });
  assert.equal(weaponValues({tp:'7W3+0'}).fields.würfelSeiten, '3');
  assert.equal(weaponValues({tp:'2W6-3'}).fields.plus, '-3');
});

test('Einzelner Fernkampfmodifikator wird nur bei explizitem Fernkampf übernommen', () => {
  const input = {tp:'1W6', rw:'1', haerte:'8', wm:'-4'};
  assert.equal(weaponValues(input, {ranged:true}).fields.wm, '-4');
  assert.equal(weaponValues(input).fields.wm, undefined);
  assert.ok(weaponValues(input).issues.includes('WM nicht übertragbar'));
});

test('Leere TP bedeutet keinen Schaden; textuelle Werte bleiben offen', () => {
  const result = weaponValues({tp:'', rw:'kurz', haerte:'7+RS', wm:'variabel'});
  assert.deepEqual(result.fields, {würfel:'0', würfelSeiten:'6', plus:'0'});
  assert.equal(result.issues.length, 3);
  assert.ok(weaponValues({tp:'2W6--1'}).issues.includes('TP nicht übertragbar'));
});
