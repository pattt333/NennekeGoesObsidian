'use strict';

const normalize = value => String(value ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('de-DE');
const identity = (name, talent) => JSON.stringify([normalize(name), normalize(talent)]);
const broadTalent = talent => /\+|^alle\b/iu.test(talent.trim());

function validateSnapshot(snapshot) {
  if (!snapshot || snapshot.version !== 1 || !Array.isArray(snapshot.weapons) ||
      !snapshot.weapons.length || !Array.isArray(snapshot.skipped)) throw new Error('Ungültiger Waffen-Snapshot');
  const rows = new Set();
  for (const weapon of snapshot.weapons) {
    if (!weapon || !Number.isInteger(weapon.row) || weapon.row < 3 || rows.has(weapon.row) ||
        !['talent', 'name', 'k', 'tp', 'rw', 'lz', 'wm', 'haerte', 'eigenschaften'].every(
          field => typeof weapon[field] === 'string' && !/[\r\n]/u.test(weapon[field])) ||
        !weapon.talent.trim() || !weapon.name.trim()) throw new Error('Ungültiges Waffenprofil im Snapshot');
    rows.add(weapon.row);
  }
  for (const item of snapshot.skipped) {
    if (!item || !Number.isInteger(item.row) || item.row < 3 || rows.has(item.row) ||
        typeof item.name !== 'string' || typeof item.reason !== 'string') throw new Error('Ungültiger Prüfhinweis im Snapshot');
    rows.add(item.row);
  }
  return snapshot;
}

function matchWeapons(entries, snapshot) {
  validateSnapshot(snapshot);
  const xml = entries.filter(entry => entry.type === 'Waffe');
  const byXml = new Map(), bySheet = new Map();
  function add(map, key, value) { if (!map.has(key)) map.set(key, []); map.get(key).push(value); }
  for (const entry of xml) {
    if (normalize(entry.name) && normalize(entry.fields?.talent)) add(byXml, identity(entry.name, entry.fields.talent), entry);
  }
  for (const weapon of snapshot.weapons) {
    if (!broadTalent(weapon.talent)) add(bySheet, identity(weapon.name, weapon.talent), weapon);
  }
  const matched = [], ambiguous = [], xmlOnly = [], sheetOnly = [], usedXml = new Set(), usedSheet = new Set();
  const skippedNames = new Set(snapshot.skipped.map(item => normalize(item.name)));
  for (const [key, weapons] of bySheet) {
    const candidates = byXml.get(key) || [];
    if (weapons.length > 1 || candidates.length > 1 || skippedNames.has(normalize(weapons[0].name))) {
      ambiguous.push({ weapons, entries: candidates, reason: 'Name und Talent mehrfach vorhanden' });
      weapons.forEach(w => usedSheet.add(w)); candidates.forEach(e => usedXml.add(e));
    } else if (candidates.length === 1) {
      matched.push({ weapon: weapons[0], entry: candidates[0] });
      usedSheet.add(weapons[0]); usedXml.add(candidates[0]);
    }
  }
  for (const weapon of snapshot.weapons) if (!usedSheet.has(weapon)) sheetOnly.push({ weapon,
    reason: broadTalent(weapon.talent) ? 'Sammelgruppe benötigt eine explizite Zuordnung' : 'Kein XML-Eintrag mit gleichem Namen und Talent' });
  for (const entry of xml) if (!usedXml.has(entry)) xmlOnly.push({ entry, reason: 'Kein Sheet-Profil mit gleichem Namen und Talent' });
  return { matched, ambiguous, xmlOnly, sheetOnly, skipped: snapshot.skipped };
}

module.exports = { validateSnapshot, matchWeapons };
