'use strict';

// Add possible stable anchors without changing existing mappings. They are
// rename-detection hints, not permission to change XML names or references.
const fs = require('node:fs');
const path = require('node:path');
const {parseDatabase} = require('./xml-database');
const {extractVaultRules, buildCandidateIndex, findCandidates} = require('./xml-rule-map.cjs');

function addStableAnchors(mapping, entries, rules) {
  const index = buildCandidateIndex(rules);
  const anchors = [...(mapping.stableAnchors || [])];
  const keys = new Set(anchors.map(x => `${x.type}\u0000${x.name}`));
  const count = new Map();
  for (const rule of rules) {
    if (!rule.sourceId || !rule.section) continue;
    const key = `${rule.type}\u0000${rule.sourceId}\u0000${rule.section}`;
    count.set(key, (count.get(key) || 0) + 1);
  }
  const xmlCounts = new Map();
  for (const entry of entries) {
    const key = `${entry.type}\u0000${entry.name}`;
    xmlCounts.set(key, (xmlCounts.get(key) || 0) + 1);
  }
  for (const entry of entries) {
    const key = `${entry.type}\u0000${entry.name}`;
    if (keys.has(key) || xmlCounts.get(key) !== 1) continue;
    const candidates = findCandidates(index, entry.type, entry.name);
    if (candidates.length !== 1) continue;
    const source = candidates[0];
    if (source.name !== entry.name) continue;
    if (!source.sourceId || !source.section || count.get(`${source.type}\u0000${source.sourceId}\u0000${source.section}`) !== 1) continue;
    anchors.push({type:entry.type, name:entry.name, sourceId:source.sourceId, section:source.section});
    keys.add(key);
  }
  return {...mapping, stableAnchors:anchors};
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const file = path.join(root, 'integration/heldensoftware/rule-mapping.json');
  const mapping = JSON.parse(fs.readFileSync(file, 'utf8'));
  const entries = parseDatabase(fs.readFileSync(path.join(root, 'integration/heldensoftware/nenneke_regeln.xml'), 'utf8')).entries;
  const next = addStableAnchors(mapping, entries, extractVaultRules(root));
  fs.writeFileSync(file, JSON.stringify(next, null, 2) + '\n', 'utf8');
  console.log(`${next.stableAnchors.length} Abschnittsanker hinterlegt; vorhandene Einträge bleiben unverändert.`);
}

module.exports = {addStableAnchors};
