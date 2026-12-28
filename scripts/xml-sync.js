'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { parseDatabase, updateEntry } = require('./xml-database');
const { extractVaultRules, buildCandidateIndex, findCandidates } = require('./xml-rule-map.cjs');
const { reviewRules, validateResponse, DEFAULT_MODEL, PROMPT_VERSION } = require('./xml-deepseek');
const { validateSnapshot, matchWeapons } = require('./xml-sheet-weapons');

const root = path.resolve(__dirname, '..');
const xmlPath = path.join(root, 'integration/heldensoftware/nenneke_regeln.xml');
const mapPath = path.join(root, 'integration/heldensoftware/rule-mapping.json');
const reportDir = path.join(root, 'build/xml-sync');
const reportPath = path.join(reportDir, 'report.md');
const cachePath = path.join(reportDir, 'review-cache.json');
const weaponSnapshotPath = path.join(root, 'integration/weapon-sheet/weapons.json');
const supported = new Set(['Vorteil', 'Fertigkeit', 'Talent', 'Waffe', 'ÜbernatürlicheFertigkeit', 'Regel']);
const oneLine = text => String(text ?? '').replace(/[\r\n]+/g, ' ').replace(/\|/g, '\\|').trim();
const keyOf = x => `${x.type}\u0000${x.name}`;

function nameDistance(left, right) {
  const normalize = value => String(value).normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase('de-DE').replace(/[^\p{L}\p{N}]/gu, '');
  const a = normalize(left), b = normalize(right);
  if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 2) return Infinity;
  let prev = Array.from({length:b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) current[j] = Math.min(current[j - 1] + 1, prev[j] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = current;
  }
  return prev[b.length] <= 2 && prev[b.length] <= Math.max(a.length, b.length) * 0.2 ? prev[b.length] : Infinity;
}

function suggestMatches(xmlEntries, sources) {
  const hints = [];
  for (const entry of xmlEntries) {
    const candidates = sources.filter(source => source.type === entry.type)
      .map(source => ({source, distance:nameDistance(entry.name, source.name)}))
      .filter(x => Number.isFinite(x.distance))
      .sort((a, b) => a.distance - b.distance || a.source.name.localeCompare(b.source.name, 'de'));
    if (candidates.length && (candidates.length === 1 || candidates[0].distance < candidates[1].distance))
      hints.push({entry, ...candidates[0]});
  }
  return hints;
}

function reviewCacheKey(input, model) {
  const {id, ...content} = input;
  return crypto.createHash('sha256').update(JSON.stringify({version:PROMPT_VERSION, model, content})).digest('hex');
}

function loadReviewCache(file) {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    return data && data.version === 1 && data.results && typeof data.results === 'object' && !Array.isArray(data.results)
      ? data : {version:1, results:{}};
  } catch { return {version:1, results:{}}; }
}

function weaponChanges(source, entry) {
  if (entry.type !== 'Waffe') return [];
  const result = [];
  const f = source.fields;
  const compare = (field, value) => {
    if (value !== undefined && value !== null && Object.hasOwn(entry.fields, field) && String(value) !== entry.fields[field])
      result.push({field, before: entry.fields[field], after: String(value)});
  };
  const tp = /^(\d+)[Ww](\d+)(?:\s*([+-])\s*(\d+))?$/.exec(f.tp || '');
  if (tp) {
    compare('würfel', +tp[1]); compare('würfelSeiten', +tp[2]);
    compare('plus', tp[3] === '-' ? -Number(tp[4]) : Number(tp[4] || 0));
  }
  if (/^\d+$/.test(f.rw || '')) compare('rw', +f.rw);
  if (/^\d+$/.test(f.haerte || '')) compare('härte', +f.haerte);
  const wm = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(f.wm || '');
  if (wm) { compare('wm', +wm[1]); compare('wmVt', +wm[2]); }
  else if (entry.fields.fk === '1' && /^[+-]?\d+$/.test(f.wm || '')) compare('wm', Number(f.wm));
  if (f.lz && f.lz !== 'x') {
    if (/^\d+$/.test(f.lz)) compare('lz', Number(f.lz));
  }
  if (typeof f.eigenschaften === 'string' && typeof entry.text === 'string') {
    const properties = f.eigenschaften.split(';').map(s => s.trim()).filter(Boolean);
    if (f.lz === 'x' && !properties.some(p => /^ladezeit(?:\s*\(|$)/iu.test(p))) properties.push('Ladezeit');
    const text = properties.join(', ');
    if (entry.text !== text) result.push({field:'text', before:entry.text, after:text});
  }
  return result;
}

function weaponFieldIssues(source, entry) {
  const f = source.fields, issues = [];
  if (!/^(\d+)[Ww](\d+)(?:\s*([+-])\s*(\d+))?$/.test(f.tp || '')) issues.push('TP nicht übertragbar');
  if (!/^\d+$/.test(f.rw || '')) issues.push('RW nicht übertragbar');
  if (!/^\d+$/.test(f.haerte || '')) issues.push('Härte nicht übertragbar');
  if (!/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.test(f.wm || '') &&
      !(entry.fields.fk === '1' && /^[+-]?\d+$/.test(f.wm || ''))) issues.push('WM nicht übertragbar');
  if (f.lz && f.lz !== 'x' && (!/^\d+$/.test(f.lz) || !Object.hasOwn(entry.fields, 'lz'))) issues.push('Ladezeit nicht übertragbar');
  for (const field of ['würfel', 'würfelSeiten', 'plus', 'rw', 'härte', 'wm']) {
    if (!Object.hasOwn(entry.fields, field)) issues.push(`XML-Attribut ${field} fehlt`);
  }
  if (/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.test(f.wm || '') && !Object.hasOwn(entry.fields, 'wmVt')) issues.push('XML-Attribut wmVt fehlt');
  if (typeof entry.text !== 'string') issues.push('Waffeneigenschaften nicht sicher ersetzbar');
  return issues;
}

function ruleFieldChanges(source, entry) {
  if (entry.type === 'Waffe') return weaponChanges(source, entry);
  const changes = [];
  const compare = (field, after) => {
    if (after !== null && after !== undefined && Object.hasOwn(entry.fields, field) && String(after) !== entry.fields[field])
      changes.push({field, before:entry.fields[field], after:String(after)});
  };
  if (entry.type === 'Fertigkeit') {
    if (/^[A-ZÄÖÜ]{2}(\/[A-ZÄÖÜ]{2}){2}$/.test(source.fields.attribute || ''))
      compare('attribute', source.fields.attribute.replace(/\//g, '|'));
    if (/^\d+$/.test(source.fields.steigerungsfaktor || '')) compare('steigerungsfaktor', source.fields.steigerungsfaktor);
  }
  if (entry.type === 'Vorteil' && Number.isInteger(source.fields.kosten)) compare('kosten', source.fields.kosten);
  return changes;
}

function identify(entries, rules, mapping) {
  const index = buildCandidateIndex(rules), groups = new Map(), overrides = new Map(), anchors = new Map();
  const excludedXml = new Map(), excludedRules = new Map();
  for (const item of mapping.excludedXml || []) {
    if (!supported.has(item.type) || !item.name || !item.reason?.trim()) throw new Error('XML-Ausnahmen benötigen Typ, Name und Begründung.');
    const key = keyOf(item);
    if (excludedXml.has(key)) throw new Error(`Doppelte XML-Ausnahme: ${item.type} ${item.name}`);
    excludedXml.set(key, item);
  }
  for (const item of mapping.excludedRules || []) {
    if (!supported.has(item.type) || !item.name || !item.sourceId || !item.reason?.trim()) throw new Error('Regelausnahmen benötigen Typ, Name, Regel-ID und Begründung.');
    const key = `${keyOf(item)}\u0000${item.sourceId}`;
    if (excludedRules.has(key)) throw new Error(`Doppelte Regelausnahme: ${item.type} ${item.name}`);
    excludedRules.set(key, item);
  }
  for (const entry of entries.filter(e => supported.has(e.type))) {
    const key = keyOf(entry); groups.set(key, [...(groups.get(key) || []), entry]);
  }
  for (const item of mapping.overrides || []) {
    const key = keyOf(item);
    if (overrides.has(key)) throw new Error(`Doppelte Zuordnung: ${item.type} ${item.name}`);
    overrides.set(key, item);
  }
  for (const item of mapping.stableAnchors || []) {
    if (!supported.has(item.type) || !item.name || !item.sourceId || !item.section) throw new Error('Stabile Zuordnungen benötigen Typ, XML-Name, Regel-ID und Abschnittsanker.');
    const key = keyOf(item);
    if (anchors.has(key)) throw new Error(`Doppelter Abschnittsanker: ${item.type} ${item.name}`);
    anchors.set(key, item);
  }
  const matched = [], ambiguous = [], missing = [], renamed = [], ignoredXml = [], ignoredRules = [], seenSource = new Set();
  for (const [key, items] of groups) {
    const entry = items[0], override = overrides.get(key);
    if (excludedXml.has(key)) { ignoredXml.push(excludedXml.get(key)); continue; }
    const anchor = anchors.get(key);
    if (anchor && !override && items.length === 1) {
      const anchored = rules.filter(r => r.type === entry.type && r.sourceId === anchor.sourceId && r.section === anchor.section);
      if (anchored.length === 1 && anchored[0].name !== entry.name) {
        renamed.push({entry, source:anchored[0]}); seenSource.add(anchored[0]); continue;
      }
      if (anchored.length !== 1) {
        ambiguous.push({entry, candidates:anchored, reason:'Gespeicherter Abschnittsanker fehlt oder ist mehrdeutig'}); continue;
      }
    }
    let candidates = override ? rules.filter(r => r.type === entry.type && r.sourceId === override.sourceId && r.name === override.sourceName)
      : findCandidates(index, entry.type, entry.name);
    if (items.length !== 1 || candidates.length > 1 || (override && candidates.length !== 1)) {
      ambiguous.push({entry, candidates, reason: 'Identität oder Zuordnung nicht eindeutig'}); continue;
    }
    if (!candidates.length) { missing.push(entry); continue; }
    const source = candidates[0];
    matched.push({entry, source, confidence: override ? 'explizite Zuordnung' : 'eindeutiger Namensvorschlag'});
    seenSource.add(source);
  }
  const sourceOnly = [];
  for (const rule of rules.filter(r => !seenSource.has(r))) {
    const excluded = excludedRules.get(`${keyOf(rule)}\u0000${rule.sourceId}`);
    if (excluded) ignoredRules.push(excluded); else sourceOnly.push(rule);
  }
  return {matched, ambiguous, missing, renamed, sourceOnly, ignoredXml, ignoredRules};
}

async function main() {
  fs.mkdirSync(reportDir, {recursive:true});
  let xml = fs.readFileSync(xmlPath, 'utf8');
  const original = xml;
  const entries = parseDatabase(xml).entries;
  const rules = extractVaultRules(root).filter(rule => rule.type !== 'Waffe');
  const mapping = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
  const found = identify(entries.filter(entry => entry.type !== 'Waffe'), rules, mapping);
  const report = ['# Sephrasto-Regelabgleich', '',
    `XML-Einträge: ${entries.length}; extrahierte Regelkandidaten: ${rules.length}.`,
    `Zuordnungen: ${found.matched.length}; mögliche Umbenennungen: ${found.renamed.length}; mehrdeutig: ${found.ambiguous.length}; XML ohne eindeutige Regelzuordnung: ${found.missing.length}; Regelkandidaten ohne Zuordnung: ${found.sourceOnly.length}.`,
    '', 'Ein eindeutiger Namensvorschlag ist keine bestätigte Identität. Fehlende Zuordnungen können XML-exklusive oder noch nicht unterstützte Inhalte sein. Änderungen müssen geprüft werden.', '',
    '## Festgestellte Feldabweichungen', ''];
  let countChanged = 0, fieldDifferences = 0, pending = 0;
  const excludedWeapons = new Set((mapping.excludedXml || []).filter(item => item.type === 'Waffe').map(item => item.name));
  const weaponEntries = entries.filter(entry => entry.type === 'Waffe' && !excludedWeapons.has(entry.name));
  if (weaponEntries.length) {
    try {
      const snapshot = validateSnapshot(JSON.parse(fs.readFileSync(weaponSnapshotPath, 'utf8')));
      const weapons = matchWeapons(weaponEntries, snapshot);
      report.push('', '### Waffen aus geprüftem Sheet-Snapshot', '');
      for (const {weapon, entry} of weapons.matched) {
        const source = {fields:weapon};
        for (const issue of weaponFieldIssues(source, entry)) {
          report.push(`- Offen: Waffe ${oneLine(entry.name)}, Sheet-Zeile ${weapon.row}: ${issue}.`);
          pending++;
        }
        for (const change of weaponChanges(source, entry)) {
          fieldDifferences++;
          report.push(`- **Waffe: ${oneLine(entry.name)}** (Sheet-Zeile ${weapon.row}): ${change.field} ${oneLine(change.before)} → ${oneLine(change.after)}.`);
          try {
            const next = updateEntry(xml, {type:'Waffe', name:entry.name, field:change.field, value:change.after});
            if (next !== xml) { xml = next; countChanged++; }
          } catch (error) { report.push(`  - Nicht angewendet: ${oneLine(error.message)}`); pending++; }
        }
      }
      for (const item of weapons.ambiguous) {
        report.push(`- Offen: mehrdeutige Waffen-Zuordnung: ${item.weapons.map(w => `${oneLine(w.name)} (Zeile ${w.row})`).join(', ')} — ${oneLine(item.reason)}.`); pending++;
      }
      for (const item of weapons.sheetOnly) {
        report.push(`- Offen: Sheet-Waffe ${oneLine(item.weapon.name)} (Zeile ${item.weapon.row}): ${oneLine(item.reason)}.`); pending++;
      }
      for (const item of weapons.xmlOnly) {
        report.push(`- Offen: XML-Waffe ${oneLine(item.entry.name)}: ${oneLine(item.reason)}.`); pending++;
      }
      for (const item of weapons.skipped) {
        report.push(`- Offen: ausgelassene Sheet-Zeile ${item.row}, ${oneLine(item.name)}: ${oneLine(item.reason)}.`); pending++;
      }
    } catch (error) {
      report.push(`- Offen: Waffen-Snapshot nicht verfügbar oder ungültig: ${oneLine(error.message)}. Keine Waffenänderungen.`);
      pending++;
    }
  }
  for (const item of found.matched) {
    for (const change of ruleFieldChanges(item.source, item.entry)) {
      fieldDifferences++;
      report.push(`- **${oneLine(item.entry.type)}: ${oneLine(item.entry.name)}** (${oneLine(item.confidence)}, ${oneLine(item.source.source)}:${item.source.line}): ${change.field} ${oneLine(change.before)} → ${oneLine(change.after)}.`);
      try {
        const next = updateEntry(xml, {type:item.entry.type, name:item.entry.name, field:change.field, value:change.after});
        if (next !== xml) { xml = next; countChanged++; }
      } catch (error) { report.push(`  - Nicht angewendet: ${oneLine(error.message)}`); pending++; }
    }
  }
  if (!fieldDifferences) report.push('Keine automatisiert erkannten Abweichungen.');
  report.push('', '## Noch nicht geprüfte XML-Felder', '');
  let uncheckedFields = 0;
  for (const item of found.matched) {
    const fields = ['voraussetzungen', 'csBeschreibung', 'probe'].filter(name => item.entry.fields[name]?.trim());
    const epText = item.entry.type === 'Vorteil' && !Number.isInteger(item.source.fields.kosten)
      ? /\*\*EP-Wert:\*\*\s*([^\n]+)/u.exec(item.source.text)?.[1]?.trim() : null;
    if (epText && Object.hasOwn(item.entry.fields, 'kosten'))
      fields.push(`EP-Wert (Regelwerk: ${oneLine(epText)}; XML: ${oneLine(item.entry.fields.kosten)})`);
    if (!fields.length) continue;
    uncheckedFields++;
    report.push(`- **${oneLine(item.entry.type)}: ${oneLine(item.entry.name)}** — ${fields.join(', ')} (${oneLine(item.source.source)}:${item.source.line}) nicht automatisch abgeglichen.`);
  }
  if (!uncheckedFields) report.push('Keine.');
  report.push('', '## Prüfung freier Texte', '');
  const limited = found.matched.filter(x => x.source.fields?.nameOnly || x.source.fields?.partial);
  for (const item of limited) report.push(`- Offen: **${oneLine(item.entry.type)}: ${oneLine(item.entry.name)}** besitzt keinen vollständigen, eindeutig abgrenzbaren Beschreibungstext.`);
  const eligible = found.matched.filter(x => !x.source.fields?.nameOnly && !x.source.fields?.partial && typeof x.entry.text === 'string' && x.source.text.trim());
  const configuredLimit = Number(process.env.XML_SYNC_LIMIT || 0);
  if (!Number.isInteger(configuredLimit) || configuredLimit < 0) throw new Error('XML_SYNC_LIMIT muss eine nichtnegative ganze Zahl sein.');
  const selected = configuredLimit ? eligible.slice(0, configuredLimit) : eligible;
  let notReviewed = eligible.length - selected.length;
  const batchSize = 8;
  const cache = loadReviewCache(cachePath);
  const model = process.env.DEEPSEEK_MODEL || DEFAULT_MODEL;
  const refresh = process.env.XML_SYNC_REFRESH === '1';
  {
    for (let offset = 0; offset < selected.length; offset += batchSize) {
      const batch = selected.slice(offset, offset + batchSize);
      const input = batch.map((item, index) => ({id: String(offset + index), type: item.entry.type,
        name: item.entry.name, source: item.source.source, rule: item.entry.type === 'Waffe' ? item.source.fields.eigenschaften : item.entry.type === 'Fertigkeit' ? item.source.text.split('**Talente:**')[0].trim() : item.source.text,
        xmlText: item.entry.text}));
      try {
        const results = [], uncached = [];
        for (const item of input) {
          const cached = !refresh && cache.results[reviewCacheKey(item, model)];
          if (cached) {
            try { results.push(validateResponse(JSON.stringify({results:[{...cached, id:item.id}]}), [item])[0]); }
            catch { uncached.push(item); }
          } else uncached.push(item);
        }
        if (uncached.length) {
          const fresh = await reviewRules(uncached);
          for (const result of fresh) {
            const item = uncached.find(x => x.id === result.id);
            const {id, ...reusable} = result;
            cache.results[reviewCacheKey(item, model)] = reusable;
          }
          results.push(...fresh);
          fs.writeFileSync(cachePath, JSON.stringify(cache), 'utf8');
        }
        for (const res of results) {
          const item = selected[Number(res.id)];
          if (res.status === 'same') continue;
          report.push(`- **${oneLine(item.entry.type)}: ${oneLine(item.entry.name)}** — ${oneLine(res.reason)} (${item.confidence}; ${oneLine(item.source.source)}:${item.source.line}).`);
          if (res.status !== 'change') { pending++; continue; }
          // Grouped stages and embedded HTML need human interpretation; a unique
          // name match is only a labelled candidate for review in the PR.
          const sharedSource = rules.filter(r => r.type === item.source.type && r.source === item.source.source &&
            r.section === item.source.section && r.text === item.source.text).length > 1;
          if (item.entry.type === 'Waffe' || sharedSource || /<[^>]+>/.test(item.entry.text)) {
            report.push(`  - Änderungsvorschlag zur manuellen Prüfung: ${oneLine(res.proposedText)}`);
            pending++; continue;
          }
          try {
            const next = updateEntry(xml, {type:item.entry.type, name:item.entry.name, field:'text', value:res.proposedText});
            if (next !== xml) { xml = next; countChanged++; }
          } catch (error) { report.push(`  - Nicht angewendet: ${oneLine(error.message)}`); pending++; }
        }
      } catch (error) {
        notReviewed += batch.length;
        report.push(`- Offen: ${batch.length} Texte ab Position ${offset + 1} nicht geprüft: ${oneLine(error.message)}.`);
        notReviewed += selected.length - offset - batch.length;
        report.push('- Weitere API-Anfragen nach dem Fehler ausgesetzt.');
        break;
      }
    }
  }
  if (configuredLimit && selected.length < eligible.length) report.push(`- Offen: ${eligible.length - selected.length} weitere Texte wegen XML_SYNC_LIMIT nicht geprüft.`);
  report.push('', '## Mögliche Umbenennungen', '');
  for (const item of found.renamed) report.push(`- **${oneLine(item.entry.type)}:** XML „${oneLine(item.entry.name)}“ → Regelwerk „${oneLine(item.source.name)}“ — stabiler Abschnitt ${oneLine(item.source.source)}#${oneLine(item.source.section)}. Nur melden; Name und Referenzen nicht automatisch ändern.`);
  if (!found.renamed.length) report.push('Keine.');
  report.push('', '## Mehrdeutige Zuordnungen', '');
  for (const item of found.ambiguous) report.push(`- ${oneLine(item.entry.type)}: ${oneLine(item.entry.name)} — ${item.candidates.map(c => `${oneLine(c.source)}:${c.line}`).join(', ') || 'kein bestätigtes Ziel'}`);
  if (!found.ambiguous.length) report.push('Keine.');
  const possible = suggestMatches(found.missing, found.sourceOnly);
  report.push('', '## Mögliche ähnliche Namen zur manuellen Prüfung', '',
    'Diese Ähnlichkeiten sind Hinweise und ändern keine Zuordnung oder XML.', '',
    ...possible.map(item => `- **${oneLine(item.entry.type)}:** XML „${oneLine(item.entry.name)}“ ↔ Regelwerk „${oneLine(item.source.name)}“ (${oneLine(item.source.source)}:${item.source.line}).`));
  if (!possible.length) report.push('Keine eindeutigen Vorschläge.');
  report.push('', '## Bewusst ausgenommene Einträge', '', ...found.ignoredXml.map(e => `- XML ${oneLine(e.type)}: ${oneLine(e.name)} — ${oneLine(e.reason)}`), ...found.ignoredRules.map(e => `- Regel ${oneLine(e.type)}: ${oneLine(e.name)} — ${oneLine(e.reason)}`), '',
    '## XML-Einträge ohne Zuordnung', '', ...found.missing.map(e => `- ${oneLine(e.type)}: ${oneLine(e.name)}`), '', '## Regelkandidaten ohne XML-Zuordnung', '', ...found.sourceOnly.map(e => `- ${oneLine(e.type)}: ${oneLine(e.name)} — ${oneLine(e.source)}:${e.line}`), '',
    `Prüfstatus: ${countChanged} XML-Feldvorschläge, ${pending} offene Einzelpunkte, ${notReviewed + limited.length} nicht geprüfte Texte, ${uncheckedFields} Einträge mit nicht geprüften Feldern.`,
    'Bei Umbenennungen und fehlenden Zuordnungen keine automatische Löschung. Die Ausgabe ist keine Bestätigung der Gleichheit.', '');
  if (xml !== original) {
    parseDatabase(xml);
    if (process.env.XML_SYNC_DRY_RUN !== '1') fs.writeFileSync(xmlPath, xml, 'utf8');
  }
  fs.writeFileSync(reportPath, report.join('\n'), 'utf8');
  console.log(`Bericht: ${path.relative(root, reportPath)}; XML-Vorschläge: ${countChanged}; offene Punkte: ${pending + notReviewed + limited.length + uncheckedFields + found.ambiguous.length}`);
  return pending || notReviewed || limited.length || uncheckedFields || found.renamed.length || found.ambiguous.length || found.missing.length || found.sourceOnly.length ? 2 : 0;
}

if (require.main === module) main().then(code => { process.exitCode = code; }).catch(error => {
  fs.mkdirSync(reportDir, {recursive:true});
  fs.writeFileSync(reportPath, `# XML-Abgleich nicht abgeschlossen\n\n${oneLine(error.message)}\n`, 'utf8');
  console.error(error.message); process.exitCode = 2;
});

module.exports = { identify, weaponChanges, ruleFieldChanges, reviewCacheKey, loadReviewCache, nameDistance, suggestMatches };
