'use strict';

// Extract possible rulebook sources, not authoritative XML mappings. Callers must
// treat duplicate candidates and any inferred name as requiring confirmation.
const fs = require('node:fs');
const path = require('node:path');

function normalizeName(name) {
  return String(name ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('de-DE');
}

function markdownText(text) {
  return text.replace(/\[([^\]]+)\]\([^\n]*?\)/gu, '$1')
    .replace(/<br\s*\/?>/giu, ' ')
    .replace(/\*\*/gu, '').replace(/<[^>]*>/gu, '').trim();
}

function listMarkdown(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'de'))
    .flatMap(e => e.isDirectory() ? listMarkdown(path.join(dir, e.name)) :
      e.isFile() && e.name.endsWith('.md') ? [path.join(dir, e.name)] : []);
}

function readDocument(file, vaultRoot) {
  const body = fs.readFileSync(file, 'utf8').replace(/\r\n/gu, '\n');
  const meta = /^---\n([\s\S]*?)\n---\n/u.exec(body);
  const id = meta && /^id:\s*(.+?)\s*$/mu.exec(meta[1]);
  return { body, lines: body.split('\n'), id: id ? id[1].trim() : null,
    source: path.relative(vaultRoot, file).split(path.sep).join('/') };
}

function cleanSection(lines) {
  return lines.join('\n').replace(/^<a\s+id="[^"]+"\s*><\/a>\s*$/gmu, '')
    .replace(/\n---\n+\*\*Regelbuchnavigation:\*\*[\s\S]*$/u, '').trim();
}

function sections(doc, level) {
  const out = [];
  const head = new RegExp(`^#{${level}}\\s+(.+?)\\s*$`, 'u');
  let current = null, anchor = null;
  for (let i = 0; i < doc.lines.length; i++) {
    const line = doc.lines[i];
    const foundAnchor = /^<a\s+id="([^"]+)"\s*><\/a>\s*$/u.exec(line);
    if (foundAnchor) anchor = foundAnchor[1];
    const heading = head.exec(line);
    if (heading) {
      if (current) out.push(current);
      current = { heading: heading[1], anchor, line: i + 1, lines: [] };
      anchor = null;
    } else if (current) current.lines.push(line);
  }
  if (current) out.push(current);
  return out;
}

function entry(doc, type, name, section, line, text, fields = {}) {
  return { type, name: name.trim(), source: doc.source, sourceId: doc.id,
    section: section || null, line, text: text.trim(), fields };
}

function skillHeading(heading) {
  const match = /^(.*?)\s*\(([A-ZÄÖÜ]{2}\/[A-ZÄÖÜ]{2}\/[A-ZÄÖÜ]{2}),\s*([^)]*)\)\s*$/u.exec(heading);
  if (!match) return null;
  return { name: match[1].trim(), attributes: match[2], factor: match[3].trim() };
}

function extractSkills(doc) {
  const out = [];
  for (const section of sections(doc, 3)) {
    const skill = skillHeading(section.heading);
    if (!skill) continue;
    const text = cleanSection(section.lines);
    out.push(entry(doc, 'Fertigkeit', skill.name, section.anchor, section.line, text,
      { attribute: skill.attributes, steigerungsfaktor: skill.factor }));
    let talentList = false;
    section.lines.forEach((line, index) => {
      if (/^\*\*Talente:\*\*/u.test(line)) { talentList = true; return; }
      if (talentList) {
        const talent = /^\s*[-*]\s+([^:]+):\s*(.*)$/u.exec(line);
        if (talent) {
          out.push(entry(doc, 'Talent', markdownText(talent[1]), section.anchor, section.line + index + 1,
            talent[2], { fertigkeit: skill.name }));
        } else if (line.trim() && !/^\s*[-*]\s/u.test(line)) talentList = false;
      }
      const inline = /^Talente:\s*(.+)$/u.exec(line);
      if (inline) {
        for (const raw of inline[1].split(',')) {
          const name = raw.replace(/\s*\(VERBILLIGT\)\s*$/iu, '').trim();
          if (name) out.push(entry(doc, 'Talent', name, section.anchor, section.line + index + 1,
            raw.trim(), { fertigkeit: skill.name, verbilligt: /\(VERBILLIGT\)/iu.test(raw), nameOnly: true }));
        }
      }
    });
  }
  return out;
}

function expandRomanName(name) {
  const match = /^(.*?)\s+((?:VI|IV|III|II|V|I)(?:\/(?:VI|IV|III|II|V|I))+)(?:\s+\([^()]+\))?$/u.exec(name);
  return match ? match[2].split('/').map(n => `${match[1]} ${n}`) : [name];
}

function extractBenefits(doc) {
  const out = [];
  const individual = doc.source.includes('/allgemeine_vorteile/');
  if (individual) {
    for (const section of sections(doc, 3)) {
      for (const name of expandRomanName(markdownText(section.heading))) {
        out.push(entry(doc, 'Vorteil', name, section.anchor, section.line, cleanSection(section.lines)));
      }
    }
  }
  doc.lines.forEach((line, index) => {
    const cells = line.split('|');
    if (cells.length < 4) return;
    const left = cells[1].trim(), right = cells[2].trim();
    if (/^(Vorteil|Voraussetzung|Bedingungen)$/iu.test(markdownText(left))) return;
    const benefit = /^\*\*([^*]+)\*\*\s*(.*)$/u.exec(right);
    if (!benefit || /^(Vorteil|Voraussetzung|Bedingungen)$/iu.test(benefit[1])) return;
    // Only the two-column advantage tables; weapons use different source paths.
    const name = markdownText(benefit[1]);
    const ep = /(\d+)\s*EP/iu.exec(left);
    out.push(entry(doc, 'Vorteil', name, null, index + 1, markdownText(benefit[2]),
      { kosten: ep ? Number(ep[1]) : null, tableContext: markdownText(left), raw: line.trim() }));
  });
  return out;
}

function extractWeapons(doc) {
  const out = [];
  let category = '';
  let separateK = false;
  const talentTables = doc.source.endsWith('/Waffen_nach_Talent.md');
  doc.lines.forEach((line, index) => {
    if (talentTables) {
      const heading = /^#{2,6}\s+(.+?)\s*$/u.exec(line);
      if (heading) category = markdownText(heading[1]);
    }
    if (!/^\s*\|/u.test(line)) return;
    const cells = line.split('|').slice(1, -1).map(s => s.trim());
    if (cells.length < 6) return;
    const first = /^\*\*(.*?)\*\*$/u.exec(cells[0]);
    if (!first) return;
    const weapon = /^(.*?)\s*\(K(\d+(?:[,.]\d+)?)\)$/u.exec(first[1]);
    if (cells.slice(1).every(v => !v)) { category = first[1]; return; }
    if (/^Waffenname$/iu.test(first[1])) {
      separateK = /^K$/iu.test(markdownText(cells[1]));
      return;
    }
    const name = weapon ? weapon[1] : first[1];
    const offset = separateK ? 1 : 0;
    const k = separateK && /^\d+(?:[,.]\d+)?$/u.test(cells[1]) ? Number(cells[1].replace(',', '.')) : null;
    out.push(entry(doc, 'Waffe', name, null, index + 1, line, {
      k: weapon ? Number(weapon[2].replace(',', '.')) : k, kategorie: category, tp: cells[1 + offset], rw: cells[2 + offset],
      wm: cells[3 + offset], haerte: cells[4 + offset], eigenschaften: markdownText(cells[5 + offset])
    }));
  });
  return out;
}

function extractManeuvers(doc) {
  return sections(doc, 4).map(section => {
    const name = markdownText(section.heading)
      .replace(/\s*\((?:(?:\d+\s*x\s*)?(?:AT|VT|PA|FK|Verbergen)\s*[-+–]\s*[^)]*|AT|VT|PA|Bewegung\s+und\s+(?:AT|VT|PA|FK)(?:\s*[-+–]\s*[^)]*)?)\)\s*$/iu, '')
      .replace(/\s+(?:AT|VT|PA|FK)(?:\s*[-+–].*)?$/iu, '').trim();
    return entry(doc, 'Regel', name, section.anchor, section.line, cleanSection(section.lines));
  });
}

function extractSupernatural(doc) {
  if (doc.source.endsWith('/antimagie/Antimagie.md')) {
    const body = doc.body.replace(/^---\n[\s\S]*?\n---\n/u, '')
      .replace(/^<!-- Source:.*?-->\s*$/mu, '').trim();
    if (!body) return [];
    const line = doc.lines.findIndex(line => line.startsWith('Mit Antimagie')) + 1;
    return [entry(doc, 'ÜbernatürlicheFertigkeit', 'Antimagie', null, line || 1, body,
      { partial: true })];
  }
  let found = sections(doc, 3);
  if (!found.length && doc.source.includes('/antimagie/')) found = sections(doc, 4);
  if (found.length !== 1) return [];
  const s = found[0];
  return [entry(doc, 'Talent', markdownText(s.heading), s.anchor, s.line, cleanSection(s.lines),
    { supernatural: true, partial: /\bsiehe oben\b/iu.test(cleanSection(s.lines)) })];
}

/** @param {string} root repository root or vault root */
function extractVaultRules(root) {
  const vaultRoot = fs.existsSync(path.join(root, 'vault', 'rules')) ? path.join(root, 'vault') : root;
  const rules = path.join(vaultRoot, 'rules');
  if (!fs.existsSync(rules)) throw new Error(`Vault-Regelverzeichnis fehlt: ${rules}`);
  const out = [];
  const addDir = (relative, extractor, filter = () => true) => {
    for (const file of listMarkdown(path.join(rules, ...relative.split('/')))) {
      const doc = readDocument(file, vaultRoot);
      if (filter(doc)) out.push(...extractor(doc));
    }
  };
  addDir('04_Fertigkeiten/Profane_Fertigkeiten', extractSkills);
  const combat = path.join(rules, '04_Fertigkeiten', '04_1_Kampffertgikeiten.md');
  if (fs.existsSync(combat)) out.push(...extractSkills(readDocument(combat, vaultRoot)));
  addDir('07_vorteile', extractBenefits, d => /\/(?:allgemeine_vorteile|profane_vorteile|kampf_vorteile|kampstile)\//u.test(d.source));
  addDir('09_Super_Skill/Super_Vorteile', extractBenefits);
  addDir('06_kampf/waffen', extractWeapons);
  addDir('06_kampf/kampfmanover', extractManeuvers);
  addDir('ubernaturliche_fertigkeiten', extractSupernatural, d => d.source.split('/').length >= 4);
  return out;
}

/** Exact type + normalized name, with all collisions preserved. */
function buildCandidateIndex(entries) {
  const map = new Map();
  for (const item of entries) {
    const key = `${item.type}\u0000${normalizeName(item.name)}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  return map;
}

function findCandidates(index, type, name) {
  return index.get(`${type}\u0000${normalizeName(name)}`) || [];
}

module.exports = { extractVaultRules, buildCandidateIndex, findCandidates, normalizeName };
