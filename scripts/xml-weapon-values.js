'use strict';

// Only convert values whose XML representation is explicit in the sheet.
function weaponValues(weapon, { ranged = false } = {}) {
  const fields = {}, issues = [];
  const text = value => String(value ?? '').trim();
  const tp = /^(\d+)[Ww](\d+)(?:\s*([+-])\s*([+-]?\d+))?$/u.exec(text(weapon.tp));
  if (!text(weapon.tp)) {
    fields.würfel = '0';
    fields.würfelSeiten = '6';
    fields.plus = '0';
  } else if (tp && Number(tp[1]) > 0 && Number(tp[2]) > 0 &&
      !(tp[2] && tp[3] === '-' && /^[+-]/u.test(tp[4]))) {
    fields.würfel = String(Number(tp[1]));
    fields.würfelSeiten = String(Number(tp[2]));
    fields.plus = String(tp[3] === '-' ? -Number(tp[4]) : Number(tp[4] || 0));
  } else issues.push('TP nicht übertragbar');

  for (const [source, target] of [['rw', 'rw'], ['haerte', 'härte']]) {
    const value = text(weapon[source]);
    if (/^\d+$/u.test(value)) fields[target] = String(Number(value));
    else issues.push(source === 'rw' ? 'RW nicht übertragbar' : 'Härte nicht übertragbar');
  }
  const wm = /^([+-]?\d+)(?:\s*\/\s*([+-]?\d+))?$/u.exec(text(weapon.wm));
  if (wm && (wm[2] !== undefined || ranged)) {
    fields.wm = String(Number(wm[1]));
    if (wm[2] !== undefined) fields.wmVt = String(Number(wm[2]));
  } else issues.push('WM nicht übertragbar');
  return { fields, issues };
}

module.exports = { weaponValues };
