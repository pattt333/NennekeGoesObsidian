'use strict';

const { validateSnapshot } = require('./xml-sheet-weapons');
const { weaponValues } = require('./xml-weapon-values');

const normalize = value => value.normalize('NFC').trim().toLocaleLowerCase('de');
const rangedSkills = new Set(['Schusswaffen', 'Feuerwaffen', 'Wurfwaffen']);
const meleeSkills = new Set(['Handgemenge', 'Hiebwaffen', 'Klingenwaffen', 'Stangenwaffen', 'Fortbewegungsmittel']);

function weaponBaseName(profile) {
  let name = normalize(profile.name);
  const suffixes = ['Wurfwaffe', 'Fernkampf', profile.talent, talentFor(profile)];
  for (const suffix of suffixes) {
    const ending = ' (' + normalize(suffix) + ')';
    if (name.endsWith(ending)) return name.slice(0, -ending.length);
  }
  return name;
}

function talentFor(profile) {
  switch (profile.talent) {
    case 'Dolche': return 'Handgemengewaffen';
    case 'Stangenwaffen': return 'Infanteriewaffen und Speere';
    case 'Tiere': return profile.skill === 'Fortbewegungsmittel' ? 'Reiten' : 'Tierkunde';
    case 'Lanzenreiten': return 'Reiten';
    default: return profile.talent;
  }
}

function buildWeapons(entries, snapshot) {
  validateSnapshot(snapshot);
  if (snapshot.skipped.length) throw new Error('Unvollständiger Waffen-Snapshot');
  for (const profile of snapshot.weapons) {
    const skill = profile.skill?.trim();
    const general = /^(?:Arkane Künste \/ passende freie Fertigkeit|Passende Nahkampffertigkeit|Schusswaffen \/ Wurfwaffen|Handwerk \/ Schusswaffen \/ passende freie Fertigkeit|Passende Zauberfertigkeit)$/u.test(skill);
    if (!skill || Boolean(profile.xmlExcluded) !== general || /[#\r\n]/u.test(skill))
      throw new Error('Ungültige Fertigkeit in Zeile ' + profile.row);
  }
  const existing = entries.filter(entry => entry.type === 'Waffe');
  const profiles = snapshot.weapons.filter(profile => !profile.xmlExcluded);
  const excluded = snapshot.weapons.filter(profile => profile.xmlExcluded);
  if (excluded.some(profile => !profile.skill?.trim() || !/\/|passend/iu.test(profile.skill)))
    throw new Error('Unvollständige oder ungültige Fertigkeit im Waffen-Snapshot');
  if (!profiles.length) throw new Error('Keine freigegebenen Waffen');
  const used = new Set();
  const names = new Set();
  const issues = [];
  const weapons = [];
  for (const profile of profiles) {
    const { skill, row } = profile;
    if (!skill?.trim() || /\/|passend/iu.test(skill)) throw new Error('Ungültige Fertigkeit in Zeile ' + row);
    const talent = talentFor(profile);
    const duplicate = profiles.some(other => other !== profile && normalize(other.name) === normalize(profile.name));
    const name = duplicate && rangedSkills.has(skill) ? profile.name + ' (' + talent + ')' : profile.name;
    if (names.has(normalize(name))) throw new Error('Mehrdeutiger Waffenname: ' + name);
    names.add(normalize(name));
    const candidates = existing.filter(entry => normalize(entry.name) === normalize(name) &&
      entry.fields.fertigkeit === skill && (entry.fields.talent === talent ||
        (profile.talent === 'Handgemengewaffen' && entry.fields.talent === 'Unbewaffnet')));
    if (candidates.length > 1) throw new Error('Mehrdeutiger XML-Eintrag: ' + name);
    const previous = candidates[0];
    if (previous) used.add(previous);
    const ranged = rangedSkills.has(skill) || (skill === 'Derekunde' &&
      (/\(Fernkampf\)$/iu.test(name) || previous?.fields.fk === '1'));
    if (!ranged && !meleeSkills.has(skill) && !(skill === 'Derekunde' && previous?.fields.fk === '0'))
      throw new Error('Unklarer Kampfmodus: ' + name);
    const values = weaponValues(profile, {ranged});
    const reload = profile.lz.trim();
    const rounds = /^([1-9]\d*)\s*KR$/iu.exec(reload);
    if (values.issues.length || (reload !== '' && reload.toLowerCase() !== 'x' && !rounds))
      throw new Error('Ungültige Waffenwerte in Zeile ' + row + ': ' +
        [...values.issues, ...(reload !== '' && reload.toLowerCase() !== 'x' && !rounds ? ['Ladezeit nicht übertragbar: ' + reload] : [])].join(', '));
    if (rounds && Number(rounds[1]) !== 1)
      issues.push(name + ' (Sheet-Zeile ' + row + '): Ladezeit ' + reload + ' widerspricht der bestätigten Regel; XML-Vorschlag: Ladezeit (1KR)');
    const fields = {
      ...previous?.fields, name, ...values.fields, fertigkeit: skill,
      talent: previous?.fields.talent ?? talent, kampfstile: previous?.fields.kampfstile ?? '',
      fk: ranged ? '1' : '0', wmVt: values.fields.wmVt ?? '0'
    };
    if (ranged) fields.lz = previous?.fields.lz ?? '0';
    const properties = profile.eigenschaften.split(/;(?![^()]*\))/u).map(value => value.trim()).filter(Boolean);
    if (reload) {
      const reloadProperty = /^Ladezeit(?:\s*\(\s*([1-9]\d*)\s*KR\s*\))?$/iu;
      for (let i = properties.length - 1; i >= 0; i--) {
        const existingReload = reloadProperty.exec(properties[i]);
        if (!existingReload) continue;
        if (existingReload[1] && Number(existingReload[1]) !== 1)
          issues.push(name + ' (Sheet-Zeile ' + row + '): Eigenschaft ' + properties[i] + ' widerspricht der bestätigten Regel; XML-Vorschlag: Ladezeit (1KR)');
        properties.splice(i, 1);
      }
      properties.push('Ladezeit (1KR)');
    }
    weapons.push({fields, text: properties.join(', '), profile, previous});
  }
  for (const weapon of weapons) {
    if (!weapon.text.includes('Fernkampfoption')) continue;
    if (weapon.fields.fk === '1') {
      issues.push(weapon.fields.name + ': Fernkampfoption bei Fernkampfprofil unverändert');
      continue;
    }
    const targets = weapons.filter(other => other !== weapon && other.fields.fk === '1' &&
      weaponBaseName(other.profile) === weaponBaseName(weapon.profile));
    if (targets.length === 1) {
      weapon.text = weapon.text.replace(/Fernkampfoption(?=,|$)/u, 'Fernkampfoption(' + targets[0].fields.name + ')');
    } else {
      issues.push(weapon.fields.name + (targets.length ? ': Mehrdeutiges Fernkampfziel im Sheet' : ': Fernkampfoption ohne Ziel im Sheet'));
    }
  }
  for (const entry of existing) {
    if (!excluded.some(profile => normalize(profile.name) === normalize(entry.name))) continue;
    if (names.has(normalize(entry.name)) || entry.text === null) throw new Error('Mehrdeutige Ausnahme: ' + entry.name);
    used.add(entry);
    weapons.push({fields: entry.fields, text: entry.text, previous: entry});
  }
  return {weapons, excluded, issues, removed: existing.filter(entry => !used.has(entry))};
}

module.exports = { buildWeapons };
