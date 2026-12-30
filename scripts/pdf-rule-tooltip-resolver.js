'use strict';

const { createHash } = require('node:crypto');

// Keys are the supplied path (with forward slashes) followed by # and the ID.
// Only explicitly anchored weapon properties, maneuvers and individual
// general advantages qualify.
function tooltipKey(path, anchor) {
  return `${path.replace(/\\/gu, '/')}#${anchor}`;
}

function decodeEntities(text) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return text.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/giu, (original, entity) => {
    if (entity[0] !== '#') return named[entity.toLowerCase()] ?? original;
    const n = entity[1].toLowerCase() === 'x'
      ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff)
      ? String.fromCodePoint(n) : original;
  });
}

function readableMarkdown(text) {
  // Balanced destinations preserve labels even for paths containing parentheses.
  let result = '';
  for (let i = 0; i < text.length;) {
    const link = /^!?\[([^\]\n]+)\]\(/u.exec(text.slice(i));
    if (link) {
      let end = i + link[0].length, depth = 1;
      while (end < text.length && depth) {
        if (text[end] === '\\') { end += 2; continue; }
        if (text[end] === '(') depth++;
        if (text[end] === ')') depth--;
        end++;
      }
      if (!depth) { result += link[1]; i = end; continue; }
    }
    result += text[i++];
  }
  return decodeEntities(result
    .replace(/!?\[\[([^\]\n]+)\]\]/gu, (_, target) => {
      const [destination, alias] = target.split('|');
      return alias ?? destination.split('#').at(-1).split('/').at(-1);
    })
    .replace(/<!--[^]*?-->/gu, '')
    .replace(/<br\s*\/?\s*>/giu, '\n')
    .replace(/<[^>]+>/gu, '')
    .replace(/\*\*([^]*?)\*\*|__([^]*?)__/gu, (_, a, b) => a ?? b)
    .replace(/(?<!\w)\*([^*\n]+)\*|(?<!\w)_([^_\n]+)_/gu, (_, a, b) => a ?? b)
    .replace(/`([^`\n]+)`/gu, '$1')
    .replace(/^\s*#{1,6}\s+/gmu, '')
    .replace(/^\s*>\s?/gmu, '')
    .replace(/^[ \t]*[-*+]\s+/gmu, '• ')
    .replace(/\\([\\`*{}\[\]()#+.!_-])/gu, '$1'))
    .split(/\n[ \t]*\n+/u).map(part => part.trim()).filter(Boolean).join('\n\n');
}

function resolveRuleTooltips(files) {
  const result = new Map();
  for (const { path, content } of files) {
    const normalizedPath = path.replace(/\\/gu, '/');
    const maneuverFile = /(?:^|\/)kampfmanover\//iu.test(normalizedPath);
    const lines = content.replace(/\r\n?/gu, '\n').split('\n');
    const advantageFile = /(?:^|\/)07_vorteile\/allgemeine_vorteile\/AV_[^/]+\.md$/iu.test(normalizedPath);
    // Some AV files contain two distinct rules under one anchor. Do not
    // assign their combined text to a single advantage.
    const advantageAnchor = advantageFile ? individualAdvantageAnchor(lines) : null;
    let active = null, fence = null;
    function finish() {
      if (!active) return;
      const body = active.lines.join('\n')
        .replace(/\n---\s*\n\s*\*\*Regelbuchnavigation:\*\*[\s\S]*$/u, '');
      const text = readableMarkdown(body);
      if (text) {
        const key = tooltipKey(path, active.id);
        if (result.has(key)) throw new Error(`Doppelter Regelanker: ${key}`);
        result.set(key, text);
      }
      active = null;
    }
    for (const [lineIndex, line] of lines.entries()) {
      const fenceMark = /^\s{0,3}(`{3,}|~{3,})/u.exec(line);
      if (fenceMark) {
        if (!fence) fence = fenceMark[1];
        else if (fenceMark[1][0] === fence[0] && fenceMark[1].length >= fence.length) fence = null;
        if (active) active.lines.push(line);
        continue;
      }
      if (fence) { if (active) active.lines.push(line); continue; }
      const anchor = /^\s{0,3}<a\s+id\s*=\s*["']([^"']+)["']\s*><\/a>\s*$/iu.exec(line);
      if (anchor) {
        finish();
        const id = anchor[1];
        const nextContent = lines.slice(lineIndex + 1).find(item => item.trim()) ?? '';
        const maneuver = maneuverFile && /^sub(?:sub)?sec-.+/u.test(id) && /^\s{0,3}#{4,6}\s+\S/u.test(nextContent);
        if (/^wf-.+/u.test(id) || maneuver || id === advantageAnchor) {
          active = { id, lines: [], level: null, advantage: id === advantageAnchor };
        }
        continue;
      }
      if (!active) continue;
      if (active.advantage && /^\s{0,3}(?:---+|\*\*\*+|___+)\s*$/u.test(line)) {
        finish();
        continue;
      }
      const heading = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/u.exec(line);
      if (heading) {
        if (active.level === null && active.lines.every(l => !l.trim())) {
          active.level = heading[1].length;
          active.lines.push(heading[2]);
          continue;
        }
        if (active.level === null || heading[1].length <= active.level) {
          finish();
          continue;
        }
      }
      active.lines.push(line);
    }
    finish();
  }
  return result;
}

function individualAdvantageAnchor(lines) {
  // Ignore fenced examples while verifying the single-heading structure.
  let fence = null;
  const anchors = [], headings = [];
  lines.forEach((line, index) => {
    const mark = /^\s{0,3}(`{3,}|~{3,})/u.exec(line);
    if (mark) {
      if (!fence) fence = mark[1];
      else if (mark[1][0] === fence[0] && mark[1].length >= fence.length) fence = null;
      return;
    }
    if (fence) return;
    const anchor = /^\s{0,3}<a\s+id\s*=\s*["']([^"']+)["']\s*><\/a>\s*$/iu.exec(line);
    if (anchor) anchors.push({ id: anchor[1], index });
    const heading = /^\s{0,3}(#{1,6})\s+\S/u.exec(line);
    if (heading) headings.push({ level: heading[1].length, index });
  });
  if (anchors.length !== 1 || headings.length !== 1 || headings[0].level !== 3 ||
      !/^subsec-(?:av|v)-.+/u.test(anchors[0].id) || headings[0].index <= anchors[0].index ||
      !lines.slice(anchors[0].index + 1, headings[0].index).every(line => !line.trim())) return null;
  const body = lines.slice(headings[0].index + 1).join('\n').split(/^\s{0,3}(?:---+|\*\*\*+|___+)\s*$/mu)[0];
  if (!/^\s*\*\*Regel:\*\*/mu.test(body)) return null;
  return anchors[0].id;
}

// Index separate rules in an AV document only when every peer section has
// an explicit rule body. The original document anchor remains unchanged.
function indexMultiAdvantageSections(files) {
  const result = [];
  for (const { path, content } of files) {
    const normalized = path.replace(/\\/gu, '/');
    const relative = /(?:^|\/)(07_vorteile\/allgemeine_vorteile\/AV_[^/]+\.md)$/iu.exec(normalized);
    if (!relative) continue;
    const lines = content.replace(/\r\n?/gu, '\n').split('\n');
    const headings = [];
    let fence = null;
    for (let line = 0; line < lines.length; line++) {
      const mark = /^\s{0,3}(`{3,}|~{3,})/u.exec(lines[line]);
      if (mark) {
        if (!fence) fence = mark[1];
        else if (mark[1][0] === fence[0] && mark[1].length >= fence.length) fence = null;
        continue;
      }
      if (fence) continue;
      const heading = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/u.exec(lines[line]);
      if (heading) headings.push({ line, level: heading[1].length, label: readableMarkdown(heading[2]) });
    }
    const peers = headings.filter(heading => heading.level === 3);
    if (peers.length < 2) continue;
    const counts = new Map();
    for (const heading of peers) counts.set(heading.label, (counts.get(heading.label) ?? 0) + 1);
    for (const heading of peers) {
      const next = headings.find(item => item.line > heading.line && item.level <= heading.level);
      let end = next?.line ?? lines.length;
      for (let line = heading.line + 1; line < end; line++) {
        if (/^\s*\*\*Regelbuchnavigation:\*\*/u.test(lines[line])) { end = line; break; }
      }
      const body = lines.slice(heading.line + 1, end).join('\n')
        .replace(/\n\s*(?:---+|\*\*\*+|___+)\s*$/u, '');
      if (!heading.label || counts.get(heading.label) !== 1 || !/^\s*\*\*Regel:\*\*/mu.test(body)) continue;
      const hash = createHash('sha256').update(relative[1].toLowerCase() + '\0' + heading.label)
        .digest('hex').slice(0, 24);
      result.push({ path: normalized, label: heading.label, line: heading.line,
        anchor: 'advantage-section-' + hash, text: readableMarkdown(heading.label + '\n\n' + body) });
    }
  }
  return result;
}

function insertMultiAdvantageAnchor(content, section) {
  const parts = content.split(/(\r?\n)/u);
  const index = section.line * 2;
  const heading = /^\s{0,3}###\s+(.+?)\s*#*\s*$/u.exec(parts[index] ?? '');
  if (!heading || readableMarkdown(heading[1]) !== section.label) {
    throw new Error('Vorteilsüberschrift stimmt nicht mehr überein');
  }
  const newline = parts[index + 1] ?? parts.find(part => /^\r?\n$/u.test(part)) ?? '\n';
  parts[index] = `[]{#${section.anchor}}${newline}${newline}` + parts[index];
  return parts.join('');
}

module.exports = { resolveRuleTooltips, tooltipKey, indexMultiAdvantageSections, insertMultiAdvantageAnchor };
