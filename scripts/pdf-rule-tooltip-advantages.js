'use strict';

const { createHash } = require('node:crypto');

function normalizePath(path) {
  return path.replace(/\\/gu, '/').replace(/^\.\//u, '');
}

// Convert the inline formatting used in advantage tables to readable PDF text.
function readableCell(cell) {
  let text = cell.replace(/<br\s*\/?\s*>/giu, '\n')
    .replace(/\*\*([^*]+)\*\*/gu, '$1')
    .replace(/__([^_]+)__/gu, '$1');
  let result = '';
  for (let i = 0; i < text.length;) {
    const link = /^\[([^\]\n]+)\]\(/u.exec(text.slice(i));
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
  return result.trim();
}

function splitRow(line) {
  // Reject escaped pipes and nonstandard rows rather than misassigning cells.
  if (/\\\|/u.test(line)) return null;
  const match = /^\s*\|([^|]*)\|([^|]*)\|\s*$/u.exec(line);
  return match && [match[1].trim(), match[2].trim()];
}

function advantageAnchor(path, label) {
  const hash = createHash('sha256').update(normalizePath(path) + '\0' + label)
    .digest('hex').slice(0, 24);
  return 'advantage-row-' + hash;
}

// Only the project's two-column Markdown advantage tables are supported.
// Each record points to the original zero-based line index.
function indexAdvantageRows(files) {
  const records = [];
  for (const { path, content } of files) {
    const normalized = normalizePath(path);
    const standard = /(?:^|\/)07_vorteile\/(?:kampf_vorteile|profane_vorteile|kampstile)\/[^/]+\.md$/iu.test(normalized);
    const supernatural = /(?:^|\/)09_Super_Skill\/Super_Vorteile\/(?:gemiensame_vorteile|gemeinsame_vorteile|geweihten_vorteile|super_stile|zauberer_vorteile)\/[^/]+\.md$/iu.test(normalized);
    if (!standard && !supernatural) continue;
    const lines = content.split(/\r?\n/u);
    let fence = null;
    for (let i = 0; i < lines.length; i++) {
      const mark = /^\s{0,3}(`{3,}|~{3,})/u.exec(lines[i]);
      if (mark) {
        if (!fence) fence = mark[1];
        else if (mark[1][0] === fence[0] && mark[1].length >= fence.length) fence = null;
        continue;
      }
      if (fence) continue;
      const header = splitRow(lines[i]);
      const separator = splitRow(lines[i + 1] ?? '');
      if (!header || !separator || !separator.every(c => /^:?-{3,}:?$/u.test(c)) ||
          header[0] !== '**Voraussetzung**' ||
          !(header[1].startsWith('**') && header[1].endsWith('**') || supernatural && header[1] === '')) continue;
      const rows = [];
      let j = i + 2;
      for (; j < lines.length && /^\s*\|/u.test(lines[j]); j++) {
        const cells = splitRow(lines[j]);
        if (!cells) { rows.length = 0; break; }
        rows.push({ cells, line: j });
      }
      // A malformed row invalidates the table.
      if (j < lines.length && /^\s*\|/u.test(lines[j])) continue;
      const context = rows.filter(r => /^(?:\*\*)?(?:Voraussetzung|Bedingungen)(?:\*\*)?$/u.test(r.cells[0]));
      for (const row of rows) {
        const name = /^\*\*([^*\n]+)\*\*(?=\s|[^\p{L}\p{N}]|$)/u.exec(row.cells[1]);
        if (!name || context.includes(row)) continue;
        const label = name[1];
        const text = [
          ...context.map(r => readableCell(r.cells[0]) + ': ' + readableCell(r.cells[1])),
          'Voraussetzung: ' + readableCell(row.cells[0]),
          readableCell(row.cells[1])
        ].join('\n\n');
        records.push({ path: normalized, line: row.line, label, text,
          anchor: advantageAnchor(normalized, label) });
      }
      i = Math.max(i, j - 1);
    }
  }
  // Duplicate labels in the same file cannot identify a unique row.
  const counts = new Map();
  for (const row of records) {
    const key = row.path + '\0' + row.label;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return records.filter(row => counts.get(row.path + '\0' + row.label) === 1);
}

// Find an explicit anchor and its section, ignoring fenced examples.
function anchorSection(content, id) {
  const lines = content.split(/\r?\n/u);
  const anchors = [];
  let fence = null;
  for (let i = 0; i < lines.length; i++) {
    const mark = /^\s{0,3}(`{3,}|~{3,})/u.exec(lines[i]);
    if (mark) {
      if (!fence) fence = mark[1];
      else if (mark[1][0] === fence[0] && mark[1].length >= fence.length) fence = null;
      continue;
    }
    if (fence) continue;
    const anchor = /^\s{0,3}<a\s+id\s*=\s*["']([^"']+)["']\s*><\/a>\s*$/iu.exec(lines[i]);
    if (anchor) anchors.push({ id: anchor[1], line: i });
  }
  const matches = anchors.filter(anchor => anchor.id === id);
  if (matches.length !== 1) return null;
  const start = matches[0].line;
  let end = anchors.find(anchor => anchor.line > start)?.line ?? lines.length;
  let level = null;
  fence = null;
  for (let i = start + 1; i < end; i++) {
    const mark = /^\s{0,3}(`{3,}|~{3,})/u.exec(lines[i]);
    if (mark) {
      if (!fence) fence = mark[1];
      else if (mark[1][0] === fence[0] && mark[1].length >= fence.length) fence = null;
      continue;
    }
    if (fence) continue;
    const heading = /^\s{0,3}(#{1,6})\s+\S/u.exec(lines[i]);
    if (!heading) continue;
    if (level === null) {
      // Only a heading immediately following the anchor defines its level.
      if (lines.slice(start + 1, i).every(line => !line.trim())) level = heading[1].length;
      else { end = i; break; }
    } else if (heading[1].length <= level) { end = i; break; }
  }
  return { start, end };
}

// The visible label selects a row only inside the referenced group section.
function resolveAdvantageTooltip(files, reference) {
  if (!reference || typeof reference.path !== 'string' || typeof reference.label !== 'string' ||
      typeof reference.anchor !== 'string') return null;
  const targets = files.filter(file => normalizePath(file.path) === normalizePath(reference.path));
  if (targets.length !== 1) return null;
  const section = reference.anchor ? anchorSection(targets[0].content, reference.anchor) : null;
  if (reference.anchor && !section) return null;
  const labels = new Set([reference.label]);
  const withoutPrefix = /^(?:Vorteil|Kampfvorteil) (.+)$/u.exec(reference.label);
  if (withoutPrefix) labels.add(withoutPrefix[1]);
  const matches = indexAdvantageRows(files).filter(row =>
    row.path === normalizePath(reference.path) && labels.has(row.label) &&
    (!section || (row.line > section.start && row.line < section.end)));
  return matches.length === 1 ? matches[0] : null;
}

// Apply only to the same unchanged source used to construct the index.
function insertAdvantageAnchor(content, row) {
  const parts = content.split(/(\r?\n)/u);
  const index = row.line * 2;
  const cells = splitRow(parts[index] ?? '');
  if (!cells || !cells[1].startsWith('**' + row.label + '**')) {
    throw new Error('Vorteilszeile stimmt nicht mehr überein');
  }
  const line = parts[index];
  const secondCellStart = line.indexOf('|', line.indexOf('|') + 1) + 1;
  const nameStart = line.indexOf('**', secondCellStart);
  parts[index] = line.slice(0, nameStart) + '[]{#' + row.anchor + '}' + line.slice(nameStart);
  return parts.join('');
}

module.exports = { indexAdvantageRows, resolveAdvantageTooltip, insertAdvantageAnchor };
