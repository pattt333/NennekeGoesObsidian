#!/usr/bin/env node
"use strict";

const assert = require("assert");
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { resolveRuleTooltips, tooltipKey, indexMultiAdvantageSections, insertMultiAdvantageAnchor } = require("./pdf-rule-tooltip-resolver");
const { indexAdvantageRows, resolveAdvantageTooltip, insertAdvantageAnchor } = require("./pdf-rule-tooltip-advantages");
const { ruleTooltipUri, ruleTooltipTargetUri } = require("./pdf-rule-tooltip-writer");

const ROOT = path.resolve(__dirname, "..");
const VAULT = path.join(ROOT, "vault");
const HEALTH_SEGMENT_FILTER = path.join(ROOT, "scripts", "health-segment-tables.lua");
const WEAPON_TABLE_FILTER = path.join(ROOT, "scripts", "pdf-weapon-tables.lua");
const PDF_LAYOUT_METADATA = path.join(ROOT, "scripts", "pdf-layout.yaml");
const PDF_TYPOGRAPHY_FILTER = path.join(ROOT, "scripts", "pdf-typography.lua");
const RULE_EXAMPLE_FILTER = path.join(ROOT, "scripts", "pdf-rule-examples.lua");
const HTML_TABLE_FILTER = path.join(ROOT, "scripts", "pdf-html-tables.lua");
const EXTRA_PDF_SPACING = "```{=typst}\n#v(0.85em)\n```";
const ADDRESSABLE_ROOTS = [path.join(VAULT, "rules"), path.join(VAULT, "grundideen-des-regeldesigns.md")];
const EXTERNAL_LINK = /^(?:[a-z][a-z0-9+.-]*:|#)/i;
const EMBED_RE = /!\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]/g;
const WIKILINK_RE = /!?\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]/g;
const MARKDOWN_LINK_RE = /(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+['"][^)]*['"])?\)/g;

function markdownFiles(directory, files = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const candidate = path.join(directory, entry.name);
    if (entry.isDirectory()) markdownFiles(candidate, files);
    else if (entry.isFile() && entry.name.endsWith(".md")) files.push(candidate);
  }
  return files.sort();
}

function addressableFiles(vault = VAULT) {
  const rules = path.join(vault, "rules");
  const files = fs.existsSync(rules) ? markdownFiles(rules) : [];
  const principles = path.join(vault, "grundideen-des-regeldesigns.md");
  if (fs.existsSync(principles)) files.unshift(principles);
  return files;
}

function slug(value) {
  return value
    .replace(/[äÄ]/g, "ae")
    .replace(/[öÖ]/g, "oe")
    .replace(/[üÜ]/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^\d+[_ -]*/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "note";
}

function headingSlug(value) {
  return slug(value).replace(/-/g, "-");
}

function splitFrontmatter(content) {
  const lineEnding = content.startsWith("---\r\n") ? "\r\n" : "\n";
  const opening = `---${lineEnding}`;
  if (!content.startsWith(opening)) return { fields: {}, body: content };
  const closingDelimiter = `${lineEnding}---${lineEnding}`;
  const closing = content.indexOf(closingDelimiter, opening.length);
  if (closing < 0) throw new Error("Unclosed YAML frontmatter.");
  const frontmatter = content.slice(opening.length, closing).split(/\r?\n/);
  const fields = { tags: [] };
  let listKey = null;
  for (const line of frontmatter) {
    const list = line.match(/^\s*-\s+(.+)$/);
    if (list && listKey) {
      fields[listKey].push(parseScalar(list[1]));
      continue;
    }
    const pair = line.match(/^([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/);
    if (!pair) continue;
    const [, key, raw] = pair;
    if (!raw) {
      fields[key] = [];
      listKey = key;
    } else {
      fields[key] = parseScalar(raw);
      listKey = null;
    }
  }
  return { fields, body: content.slice(closing + closingDelimiter.length) };
}

function parseScalar(value) {
  const trimmed = value.trim();
  if (trimmed.startsWith('"')) {
    try { return JSON.parse(trimmed); } catch { return trimmed.slice(1, -1); }
  }
  return trimmed.replace(/^'|'$/g, "");
}

function titleFrom(content, fallback) {
  const match = content.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function deriveId(file, vault = VAULT) {
  const relative = path.relative(vault, file).replace(/\\/g, "/").replace(/\.md$/, "");
  if (relative === "grundideen-des-regeldesigns") return "design.regeldesign";
  const parts = relative.split("/");
  if (parts[0] === "rules") parts.shift();
  return ["rule", ...parts.map(slug)].join(".");
}

function yaml(value) {
  return JSON.stringify(String(value));
}

function renderFrontmatter(fields, lineEnding = "\n") {
  return [
    "---",
    `id: ${fields.id}`,
    `title: ${yaml(fields.title)}`,
    `type: ${fields.type}`,
    "tags:",
    ...fields.tags.map(tag => `  - ${tag}`),
    "---",
    "",
  ].join(lineEnding);
}

function assignIds(vault = VAULT) {
  const seen = new Map();
  const changes = [];
  for (const file of addressableFiles(vault)) {
    const content = fs.readFileSync(file, "utf8");
    const { fields, body } = splitFrontmatter(content);
    const lineEnding = content.includes("\r\n") ? "\r\n" : "\n";
    const id = fields.id || deriveId(file, vault);
    if (seen.has(id)) throw new Error(`Duplicate rule ID ${id}: ${file} and ${seen.get(id)}`);
    seen.set(id, file);
    const type = fields.type || (id.startsWith("design.") ? "design-principles" : "rule");
    const relative = path.relative(path.join(vault, "rules"), file);
    const primaryTag = id.startsWith("design.") ? "design" : slug(relative.split(path.sep)[0]);
    const tags = Array.isArray(fields.tags) && fields.tags.length ? fields.tags.map(slug) : [primaryTag];
    const next = renderFrontmatter({ id, title: fields.title || titleFrom(body, path.basename(file, ".md")), type, tags }, lineEnding) + body.replace(/^\r?\n+/, "");
    if (next !== content) {
      fs.writeFileSync(file, next, "utf8");
      changes.push(path.relative(vault, file).replace(/\\/g, "/"));
    }
  }
  return changes;
}

function resolveTarget(rawTarget, source, vault = VAULT) {
  let target = rawTarget.trim().replace(/^<|>$/g, "");
  if (!target || EXTERNAL_LINK.test(target)) return null;
  target = decodeURIComponent(target.split("#", 1)[0]);
  if (!target) return source;
  const candidates = [];
  if (target.startsWith("/")) candidates.push(path.join(vault, target.slice(1)));
  else {
    candidates.push(path.resolve(path.dirname(source), target));
    candidates.push(path.join(vault, target));
  }
  for (let candidate of candidates) {
    if (!path.extname(candidate)) candidate += ".md";
    const normalized = path.normalize(candidate);
    if (normalized.startsWith(path.normalize(vault + path.sep)) && fs.existsSync(normalized)) return normalized;
  }
  return undefined;
}

function validateLinks(vault = VAULT) {
  const failures = [];
  let linkCount = 0;
  for (const file of markdownFiles(vault)) {
    const content = fs.readFileSync(file, "utf8");
    for (const [regex, kind] of [[WIKILINK_RE, "Obsidian"], [MARKDOWN_LINK_RE, "Markdown"]]) {
      regex.lastIndex = 0;
      let match;
      while ((match = regex.exec(content)) !== null) {
        linkCount += 1;
        const resolved = resolveTarget(match[1], file, vault);
        if (resolved === undefined) failures.push({ file, target: match[1], kind });
      }
    }
    for (const segment of splitHtmlTableBlocks(content)) {
      if (!segment.table) continue;
      const anchors = /<a\b(?:"[^"]*"|'[^']*'|[^'">])*?\s+href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/giu;
      for (const match of segment.text.matchAll(anchors)) {
        const target = decodeHtmlAttribute(match[1] ?? match[2] ?? match[3]);
        linkCount += 1;
        if (resolveTarget(target, file, vault) === undefined) failures.push({ file, target, kind: 'HTML' });
      }
    }
  }
  if (failures.length) {
    const details = failures.map(({ file, target, kind }) => `${path.relative(vault, file)}: ${kind} link ${target}`).join("\n");
    throw new Error(`Broken rulebook links:\n${details}`);
  }
  return linkCount;
}

function decodeHtmlAttribute(value) {
  return value.replace(/&(?:amp|quot|apos|lt|gt|#\d+|#x[\da-f]+);/giu, entity => {
    const names = { '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>' };
    const lower = entity.toLowerCase();
    if (names[lower]) return names[lower];
    const n = lower.startsWith('&#x') ? parseInt(lower.slice(3, -1), 16) : parseInt(lower.slice(2, -1), 10);
    return Number.isInteger(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : entity;
  });
}

function validateMetadata(vault = VAULT) {
  const ids = new Map();
  const errors = [];
  for (const file of addressableFiles(vault)) {
    const { fields } = splitFrontmatter(fs.readFileSync(file, "utf8"));
    const relative = path.relative(vault, file);
    if (!fields.id || !/^[a-z][a-z0-9-]*(?:\.[a-z0-9-]+)*$/.test(fields.id)) errors.push(`${relative}: invalid id`);
    else if (ids.has(fields.id)) errors.push(`${relative}: duplicate id ${fields.id}`);
    else ids.set(fields.id, file);
    if (!fields.title) errors.push(`${relative}: missing title`);
    if (!fields.type) errors.push(`${relative}: missing type`);
    if (!Array.isArray(fields.tags) || !fields.tags.length) errors.push(`${relative}: missing tags`);
  }
  if (errors.length) throw new Error(`Invalid rule metadata:\n${errors.join("\n")}`);
  return ids.size;
}

function bookConfig(root = ROOT) {
  const config = fs.readFileSync(path.join(root, "book.yaml"), "utf8");
  const setting = name => {
    const match = config.match(new RegExp(`^\\s*${name}:\\s*([^#\\r\\n]+)`, "m"));
    return match && match[1].trim().replace(/^['"]|['"]$/g, "");
  };
  return {
    entrypoint: setting("entrypoint"),
    output: setting("file"),
    title: setting("title") || "Nenneke",
    pdfEngine: setting("pdf_engine") || "typst",
  };
}

function resolveEmbed(rawTarget, source, vault = VAULT) {
  const target = rawTarget.trim();
  const candidates = target.startsWith("/")
    ? [path.join(vault, target.slice(1))]
    : [path.resolve(path.dirname(source), target), path.join(vault, target)];
  for (let candidate of candidates) {
    if (!path.extname(candidate)) candidate += ".md";
    const normalized = path.normalize(candidate);
    if (normalized.startsWith(path.normalize(vault + path.sep)) && fs.existsSync(normalized)) return normalized;
  }
  throw new Error(`Missing book include ${rawTarget} from ${path.relative(vault, source)}`);
}

function resolveBookTree(entrypoint, vault = VAULT, options = {}) {
  const ordered = [];
  const included = new Set();
  function walk(file, chain) {
    if (chain.includes(file)) {
      throw new Error(`Book include cycle: ${[...chain, file].map(item => path.relative(vault, item)).join(" -> ")}`);
    }
    if (included.has(file)) {
      throw new Error(`Book include duplicates ${path.relative(vault, file)} via ${[...chain, file].map(item => path.relative(vault, item)).join(" -> ")}`);
    }
    included.add(file);
    ordered.push(file);
    const content = fs.readFileSync(file, "utf8");
    const chapterFile = path.relative(vault, file).startsWith(path.join('book', 'chapters') + path.sep);
    if (options.pageBreakEvents && chapterFile) {
      let fence = null;
      for (const line of removeVaultOnlyBlocks(content).split(/\r?\n/)) {
        const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
        if (fence) {
          if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
          continue;
        }
        if (marker) { fence = marker[1]; continue; }
        if (line.trim() === '<!-- pdf-pagebreak -->') {
          ordered.push({ type: 'pagebreak' });
          continue;
        }
        for (const match of line.matchAll(EMBED_RE)) walk(resolveEmbed(match[1], file, vault), [...chain, file]);
      }
    } else {
      for (const match of content.matchAll(EMBED_RE)) walk(resolveEmbed(match[1], file, vault), [...chain, file]);
    }
  }
  walk(entrypoint, []);
  return ordered;
}

function resolveConfiguredBook(root = ROOT) {
  const config = bookConfig(root);
  if (!config.entrypoint) throw new Error("book.yaml is missing book.entrypoint.");
  const entrypoint = path.resolve(root, config.entrypoint);
  if (!entrypoint.startsWith(path.normalize(VAULT + path.sep)) || !fs.existsSync(entrypoint)) {
    throw new Error(`Invalid book entrypoint: ${config.entrypoint}`);
  }
  return { config, files: resolveBookTree(entrypoint, VAULT) };
}

function normalizeTableStarts(content) {
  const lines = content.split(/\r?\n/);
  const output = [];
  let fence = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (marker) {
      if (!fence) fence = { char: marker[1][0], length: marker[1].length };
      else if (marker[1][0] === fence.char && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
      output.push(line);
      continue;
    }
    if (!fence && /^ {0,3}\|.*\|\s*$/.test(line) &&
        /^ {0,3}\|\s*:?-{3,}/.test(lines[i + 1] || "") &&
        output.length && output[output.length - 1].trim()) output.push("");
    output.push(line);
  }
  return output.join("\n");
}

// Only standalone HTML table blocks are imported; fenced Markdown examples stay literal.
function splitHtmlTableBlocks(content) {
  const segments = [];
  let plain = [], table = null, depth = 0, fence = null, comment = false;
  const flushPlain = () => { if (plain.length) segments.push({ table: false, text: plain.join('\n') }); plain = []; };
  for (const line of content.split(/\r?\n/)) {
    if (!table) {
      const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
      if (fence) {
        plain.push(line);
        if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
        continue;
      }
      if (marker) { fence = marker[1]; plain.push(line); continue; }
      if (comment) { plain.push(line); if (line.includes('-->')) comment = false; continue; }
      if (/^\s*<!--/.test(line)) { plain.push(line); if (!line.includes('-->')) comment = true; continue; }
      if (!/^ {0,3}<table(?:\s|>|$)/iu.test(line)) { plain.push(line); continue; }
      flushPlain();
      table = [];
    }
    table.push(line);
    const tags = /<(\/?)table\b(?:"[^"]*"|'[^']*'|[^'">])*>/giu;
    const matches = [...table.join('\n').replace(/<!--[\s\S]*?(?:-->|$)/gu, '').matchAll(tags)];
    depth = 0;
    for (const match of matches) depth += match[1] ? -1 : 1;
    if (depth < 0) throw new Error('Ungültige HTML-Tabelle: unerwartetes </table>');
    if (matches.length && depth === 0) {
      const last = table[table.length - 1].match(/^(.*<\/table\s*>)(\s*\S[\s\S]*)$/iu);
      if (last) table[table.length - 1] = last[1];
      segments.push({ table: true, text: table.join('\n') });
      table = null;
      if (last) plain.push(last[2].trimStart());
    }
  }
  if (table) throw new Error('HTML-Tabelle nicht geschlossen: </table> fehlt');
  flushPlain();
  return segments;
}

function prepareHtmlTables(content) {
  return splitHtmlTableBlocks(content).map(segment => {
    if (!segment.table) return segment.text;
    const lengths = [...segment.text.matchAll(/^ {0,3}(~{3,})/gmu)].map(match => match[1].length);
    const fence = '~'.repeat(Math.max(3, ...lengths.map(length => length + 1)));
    return `\n${fence}{=html}\n${segment.text}\n${fence}\n`;
  }).join('\n');
}

function preserveIntentionalPdfSpacing(content) {
  const lines = content.split(/\r?\n/);
  const output = [];
  let blankLines = 0;
  let fenceMarker = null;

  const flushBlankLines = () => {
    if (!blankLines) return;
    output.push("");
    for (let index = 1; index < blankLines; index += 1) output.push(EXTRA_PDF_SPACING, "");
    blankLines = 0;
  };

  for (const line of lines) {
    const fence = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (fenceMarker) {
      output.push(line);
      if (fence && fence[1][0] === fenceMarker[0] && fence[1].length >= fenceMarker.length && !fence[2].trim()) fenceMarker = null;
      continue;
    }
    if (fence) {
      flushBlankLines();
      output.push(line);
      fenceMarker = fence[1];
      continue;
    }
    if (/^\s*$/.test(line)) {
      blankLines += 1;
      continue;
    }
    flushBlankLines();
    output.push(line);
  }
  flushBlankLines();
  return output.join("\n");
}

function removeVaultOnlyBlocks(content) {
  const lines = content.split("\n"), output = [];
  let hidden = false, fence = null;
  for (const line of lines) {
    const marker = line.trim();
    const fenceLine = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (!hidden) output.push(line);
      if (fenceLine && fenceLine[1][0] === fence[0] && fenceLine[1].length >= fence.length && !fenceLine[2].trim()) fence = null;
      continue;
    }
    if (fenceLine) {
      fence = fenceLine[1];
      if (!hidden) output.push(line);
      continue;
    }
    if (marker === "<!-- pdf-exclude:start -->") {
      if (hidden) throw new Error("Verschachtelte pdf-exclude-Markierung");
      hidden = true;
      if (output.length && !output[output.length - 1].trim()) output.pop();
    } else if (marker === "<!-- pdf-exclude:end -->") {
      if (!hidden) throw new Error("pdf-exclude-Ende ohne Anfang");
      hidden = false;
    } else if (!hidden) output.push(line);
  }
  if (hidden) throw new Error("pdf-exclude-Bereich nicht geschlossen");
  return output.join("\n");
}

function renderPdfPageBreaks(content) {
  const output = [];
  let fence = null;
  let afterBreak = false;
  for (const line of content.split(/\r?\n/)) {
    if (afterBreak && !line.trim()) {
      afterBreak = false;
      continue;
    }
    afterBreak = false;
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      output.push(line);
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
    } else if (marker) {
      fence = marker[1];
      output.push(line);
    } else if (line.trim() === '<!-- pdf-pagebreak -->') {
      if (output.length && output[output.length - 1].trim()) output.push('');
      output.push('```{=typst}', '#pagebreak()', '```', '');
      afterBreak = true;
    } else {
      output.push(line);
    }
  }
  return output.join('\n');
}

function extractPdfDesignSection(content) {
  const start = '<!-- pdf-design:start -->';
  const end = '<!-- pdf-design:end -->';
  const starts = content.split(start).length - 1;
  const ends = content.split(end).length - 1;
  if (starts !== ends || starts > 1 || (starts && content.indexOf(start) > content.indexOf(end))) {
    throw new Error('Ungültige pdf-design-Markierungen');
  }
  if (!starts) return { content, design: null };
  const first = content.indexOf(start), last = content.indexOf(end);
  const section = content.slice(first + start.length, last).trim();
  if (!/^## Designprinzipien\s*(?:\r?\n)/.test(section)) throw new Error('pdf-design-Bereich benötigt Überschrift Designprinzipien');
  const title = content.match(/^#\s+(.+)$/m)?.[1]?.trim();
  if (!title) throw new Error('pdf-design-Bereich benötigt eine Kapitelüberschrift');
  const design = `## ${title}\n\n${section.replace(/^## Designprinzipien\s*(?:\r?\n)+/, '')}`.trim();
  return { content: content.slice(0, first) + content.slice(last + end.length), design };
}

function prepareTooltipContent(content, source, rules, uniqueAnchors, diagnostics, vault = VAULT, advantageFiles = [], multiSections = []) {
  let fence = null;
  return content.split(/\r?\n/).map(line => {
    const marker = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
      return line;
    }
    if (fence) return line;
    line = line.replace(/^\s*<a id="([^"]+)"><\/a>\s*$/, (original, anchor) =>
      rules.has(tooltipKey(source, anchor)) && uniqueAnchors.has(anchor) ? `[]{#${anchor}}` : original);
    function findFile(filePart, wiki) {
      const direct = resolveTarget(filePart, source, vault);
      if (direct || !wiki || !filePart) return direct;
      const wanted = filePart.replace(/\\/g, '/').replace(/\.md$/i, '').toLocaleLowerCase('de');
      const candidates = new Set([
        ...[...rules.keys()].map(key => key.slice(0, key.lastIndexOf('#'))),
        ...advantageFiles.map(item => path.join(vault, item.path)),
      ].filter(file => {
        const relative = path.relative(vault, file).replace(/\\/g, '/').replace(/\.md$/i, '').toLocaleLowerCase('de');
        return relative === wanted || relative.endsWith('/' + wanted);
      }).map(file => path.normalize(file)));
      return candidates.size === 1 ? [...candidates][0] : undefined;
    }
    function destination(target, label, wiki = false) {
      function multiDestination(file, fragment) {
        if (!file || !label) return null;
        const normalized = file.replace(/\\/g, '/');
        const labels = new Set([label, label.replace(/^(?:Vorteil|Kampfvorteil) /, '')]);
        const matches = multiSections.filter(section => section.path === normalized && labels.has(section.label));
        if (matches.length !== 1) return null;
        const section = matches[0];
        if (fragment) {
          const rel = path.relative(vault, file).replace(/\\/g, '/');
          const sourceFile = advantageFiles.find(item => item.path === rel);
          if (!sourceFile) return null;
          const lines = sourceFile.content.split(/\r?\n/);
          const anchors = [];
          for (let i = 0; i < section.line; i++) {
            const m = /^\s*<a\s+id=["']([^"']+)["']\s*><\/a>\s*$/.exec(lines[i]);
            if (m) anchors.push(m[1]);
          }
          if (anchors.filter(id => id === fragment).length !== 1 || anchors.at(-1) !== fragment) return null;
        }
        return uniqueAnchors.has(section.anchor) ? ruleTooltipUri(section.anchor) : null;
      }
      if (!target.includes('#') && !/^[a-z][a-z0-9+.-]*:/i.test(target)) {
        const file = findFile(target, wiki);
        const multi = multiDestination(file, '');
        if (multi) return multi;
        if (file && /[\\/]07_vorteile[\\/]allgemeine_vorteile[\\/]AV_[^\\/]+\.md$/i.test(file)) {
          const prefix = file.replace(/\\/g, '/') + '#';
          const entries = [...rules.keys()].filter(key => key.startsWith(prefix));
          if (entries.length === 1) {
            const anchor = entries[0].slice(prefix.length);
            if (uniqueAnchors.has(anchor)) return ruleTooltipUri(anchor);
          }
          diagnostics.push({ source: path.relative(vault, source).replace(/\\/g, '/'), target });
        }
        if (file && label) {
          const row = resolveAdvantageTooltip(advantageFiles, { path: path.relative(vault, file).replace(/\\/g, '/'), anchor: '', label });
          if (row && uniqueAnchors.has(row.anchor)) return ruleTooltipUri(row.anchor);
        }
        return null;
      }
      const match = /^([^#]*)(?:#(.+))$/.exec(target);
      if (!match) return null;
      const [, filePart, anchor] = match;
      if (/^[a-z][a-z0-9+.-]*:/i.test(filePart)) return null;
      const file = filePart ? findFile(filePart, wiki) : source;
      const multi = multiDestination(file, anchor);
      if (multi) return multi;
      if (file && rules.has(tooltipKey(file, anchor)) && uniqueAnchors.has(anchor)) return ruleTooltipUri(anchor);
      if (file && label) {
        const row = resolveAdvantageTooltip(advantageFiles, { path: path.relative(vault, file).replace(/\\/g, '/'), anchor, label });
        if (row && uniqueAnchors.has(row.anchor)) return ruleTooltipUri(row.anchor);
      }
      if (/^(?:wf-|subsubsec-|kv-|pv-|subsec-av-)/.test(anchor)) {
        diagnostics.push({ source: path.relative(vault, source).replace(/\\/g, '/'), target });
      }
      return null;
    }
    line = line.replace(/(?<!!)\[([^\]\n]+)\]\(([^)\s]+)\)/g, (original, label, target) => {
      const resolved = destination(target, label);
      return resolved ? `[${label}](${resolved})` : original;
    });
    line = line.replace(/(?<!!)\[\[([^\]#|]+)#([^\]|]+)(?:\|([^\]]+))?\]\]/g, (original, file, anchor, alias) => {
      const resolved = destination(`${file}#${anchor}`, alias || anchor, true);
      return resolved ? `[${alias || anchor}](${resolved})` : original;
    });
    line = line.replace(/(?<!!)\[\[([^\]#|]+)(?:\|([^\]]+))?\]\]/g, (original, file, alias) => {
      const resolved = destination(file, alias, true);
      return resolved ? `[${alias || file.split('/').pop()}](${resolved})` : original;
    });
    line = line.replace(/(<a\s+[^>]*href=["'])([^"']+)(["'][^>]*>)([^<]*)(<\/a>)/gi, (original, before, target, after, label, close) => {
      const resolved = destination(target, label);
      return resolved ? before + resolved + after + label + close : original;
    });
    return line.replace(/\[\]\{#([\w-]+)\}/g, (original, anchor) => uniqueAnchors.has(anchor)
      ? original + '`#box(width: 0pt)[#link("' + ruleTooltipTargetUri(anchor) + '")[#text(fill: rgb("00000000"))[.]]]`{=typst}' : original);
  }).join('\n');
}

async function buildPdf(root = ROOT) {
  const { config, files } = resolveConfiguredBook(root);
  const events = resolveBookTree(path.resolve(root, config.entrypoint), VAULT, { pageBreakEvents: true });
  const tooltipFiles = events.filter(file => typeof file === 'string').map(file => ({ path: file, content: fs.readFileSync(file, 'utf8') }));
  const rules = resolveRuleTooltips(tooltipFiles);
  const multiSections = indexMultiAdvantageSections(tooltipFiles);
  const advantageFiles = tooltipFiles.map(file => ({ path: path.relative(VAULT, file.path).replace(/\\/g, '/'), content: file.content }));
  const advantageRows = indexAdvantageRows(advantageFiles);
  const uniqueAnchors = new Map();
  for (const [key, text] of rules) {
    const anchor = key.slice(key.lastIndexOf('#') + 1);
    uniqueAnchors.set(anchor, uniqueAnchors.has(anchor) ? null : text);
  }
  for (const [anchor, text] of uniqueAnchors) if (!text) uniqueAnchors.delete(anchor);
  for (const row of advantageRows) uniqueAnchors.set(row.anchor, row.text);
  for (const section of multiSections) uniqueAnchors.set(section.anchor, section.text);
  const diagnostics = [];
  if (!config.output) throw new Error("book.yaml is missing output.file.");
  const buildDirectory = path.join(root, "build");
  fs.mkdirSync(buildDirectory, { recursive: true });
  const parts = [];
  const designSections = [];
  let chapterBreakPending = false;
  for (const file of events) {
    if (typeof file !== 'string') {
      parts.push('```{=typst}\n#pagebreak()\n```');
      continue;
    }
    const relative = path.relative(VAULT, file);
    if (relative.startsWith(path.join("book", "chapters") + path.sep)) {
      chapterBreakPending = true;
      continue;
    }
    let rawContent = fs.readFileSync(file, "utf8");
    const relativePath = path.relative(VAULT, file).replace(/\\/g, '/');
    for (const row of advantageRows) if (row.path === relativePath) rawContent = insertAdvantageAnchor(rawContent, row);
    for (const section of multiSections.filter(item => item.path === file.replace(/\\/g, '/')).sort((a, b) => b.line - a.line)) rawContent = insertMultiAdvantageAnchor(rawContent, section);
    const extracted = extractPdfDesignSection(removeVaultOnlyBlocks(splitFrontmatter(rawContent).body));
    if (extracted.design) designSections.push(extracted.design);
    const tooltipContent = prepareTooltipContent(extracted.content, file, rules, uniqueAnchors, diagnostics, VAULT, advantageFiles, multiSections);
    const content = preserveIntentionalPdfSpacing(normalizeTableStarts(renderPdfPageBreaks(prepareHtmlTables(tooltipContent)))
      .replace(EMBED_RE, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/^\*\*Regelbuchnavigation:\*\*.*$/gm, "")
      .replace(/(?:\r?\n\s*---\s*)+$/g, "")
      .replace(/^(\*\*[^*\r\n]+:\*\*)\r?\n(?=-\s)/gm, "$1\n\n")
      .trim());
    if (!content) continue;
    if (chapterBreakPending) {
      parts.push("\`\`\`{=typst}\n#pagebreak()\n\`\`\`");
      chapterBreakPending = false;
    }
    parts.push(content);
  }
  if (designSections.length) {
    parts.push("```{=typst}\n#pagebreak()\n```", "# Anhang: Designprinzipien", ...designSections.map(section => preserveIntentionalPdfSpacing(normalizeTableStarts(renderPdfPageBreaks(prepareHtmlTables(section))))));
  }
  const combined = ["\`\`\`{=typst}\n#pagebreak()\n\`\`\`", ...parts].join("\n\n\n") + "\n";
  const intermediate = path.join(buildDirectory, "Nenneke.md");
  const output = path.resolve(root, config.output);
  fs.writeFileSync(intermediate, combined, "utf8");
  fs.mkdirSync(path.dirname(output), { recursive: true });
  const result = spawnSync("pandoc", [intermediate, "--from=markdown+raw_html", "--metadata-file", PDF_LAYOUT_METADATA, "--lua-filter", HTML_TABLE_FILTER, "--lua-filter", PDF_TYPOGRAPHY_FILTER, "--lua-filter", WEAPON_TABLE_FILTER, "--lua-filter", HEALTH_SEGMENT_FILTER, "--lua-filter", RULE_EXAMPLE_FILTER, "--output", output, "--toc", "--number-sections", "--top-level-division=chapter", `--pdf-engine=${config.pdfEngine}`, "--metadata", `title=${config.title}`, "--metadata", "lang=de-DE"], { cwd: root, encoding: "utf8" });
  if (result.error) throw new Error(`Could not run pandoc: ${result.error.message}`);
  if (result.status !== 0) throw new Error(result.stderr || "Pandoc PDF build failed.");
  const { PDFDocument } = require('pdf-lib');
  const { convertRuleTooltips } = require('./pdf-rule-tooltip-writer');
  const document = await PDFDocument.load(fs.readFileSync(output));
  const tooltipCount = convertRuleTooltips(document, uniqueAnchors);
  fs.writeFileSync(output, await document.save());
  fs.writeFileSync(path.join(buildDirectory, 'tooltip-report.json'), JSON.stringify({ tooltipCount, unresolved: diagnostics }, null, 2) + '\n');
  console.log(`PDF: ${tooltipCount} Tooltip-Flächen, ${diagnostics.length} ungeklärte Regelverweise (build/tooltip-report.json).`);
  return { output, files };
}

function exportRag(vault = VAULT, destination = path.join(ROOT, "build", "rag", "rulebook.jsonl")) {
  const records = [];
  for (const file of addressableFiles(vault)) {
    const content = fs.readFileSync(file, "utf8");
    const { fields, body } = splitFrontmatter(content);
    const headings = [...body.matchAll(/^##\s+(.+)$/gm)];
    const sections = headings.length ? headings.map((match, index) => ({
      heading: match[1].trim(),
      content: body.slice(match.index, headings[index + 1] ? headings[index + 1].index : body.length).trim(),
    })) : [{ heading: fields.title, content: body.trim() }];
    const relative = path.relative(vault, file).replace(/\\/g, "/");
    for (const section of sections) {
      const anchor = headingSlug(section.heading);
      const record = {
        ruleId: fields.id,
        title: fields.title,
        section: section.heading,
        canonicalLink: `/${relative}#${anchor}`,
        sourcePath: relative,
        content: section.content,
      };
      record.contentHash = crypto.createHash("sha256").update(record.content).digest("hex");
      records.push(record);
    }
  }
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, records.map(record => JSON.stringify(record)).join("\n") + "\n", "utf8");
  return records.length;
}

function selfTest() {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "nenneke-book-"));
  const vault = path.join(temporary, "vault");
  fs.mkdirSync(vault, { recursive: true });
  const write = (name, value) => {
    const target = path.join(vault, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, value, "utf8");
    return target;
  };
  const root = write("book/index.md", "![[chapter]]\n");
  write("book/chapter.md", "![[nested]]\n");
  write("book/nested.md", "# Nested\n");
  assert.deepStrictEqual(resolveBookTree(root, vault).map(file => path.relative(vault, file).split(path.sep).join("/")), ["book/index.md", "book/chapter.md", "book/nested.md"]);
  write("book/nested.md", "![[index]]\n");
  assert.throws(() => resolveBookTree(root, vault), /cycle/);
  const chapter = write('book/chapters/pagebreak-test.md', '![[../a]]\n<!-- pdf-pagebreak -->\n![[../b]]\n```md\n<!-- pdf-pagebreak -->\n```\n');
  write('book/a.md', '![[c]]\n');
  write('book/b.md', '# B\n');
  write('book/c.md', '# C\n');
  const events = resolveBookTree(chapter, vault, { pageBreakEvents: true });
  assert.deepStrictEqual(events.map(item => typeof item === 'string' ? path.relative(vault, item).split(path.sep).join('/') : item.type),
    ['book/chapters/pagebreak-test.md', 'book/a.md', 'book/c.md', 'pagebreak', 'book/b.md']);
  assert.equal(resolveBookTree(chapter, vault).length, 4);
  write("rules/test.md", "---\nid: rule.test\ntitle: \"Test\"\ntype: rule\ntags:\n  - test\n---\n\n# Test\n\n## Abschnitt\n\nInhalt\n");
  const exportFile = path.join(temporary, "records.jsonl");
  assert.strictEqual(exportRag(vault, exportFile), 1);
  const record = JSON.parse(fs.readFileSync(exportFile, "utf8"));
  assert.deepStrictEqual(record, {
    ruleId: "rule.test",
    title: "Test",
    section: "Abschnitt",
    canonicalLink: "/rules/test.md#abschnitt",
    sourcePath: "rules/test.md",
    content: "## Abschnitt\n\nInhalt",
    contentHash: crypto.createHash("sha256").update("## Abschnitt\n\nInhalt").digest("hex"),
  });
  write("rules/crlf.md", "---\r\nid: rule.crlf\r\ntitle: \"CRLF\"\r\ntype: rule\r\ntags:\r\n  - test\r\n---\r\n\r\n# CRLF\r\n");
  assert.strictEqual(validateMetadata(vault), 2);
  const actualBook = resolveConfiguredBook().files.map(file => path.relative(VAULT, file).split(path.sep).join('/'));
  const weaponTables = 'rules/06_kampf/waffen/Waffen_nach_Talent.md';
  assert.equal(actualBook.filter(file => file === weaponTables).length, 1);
  assert.ok(actualBook.indexOf('rules/06_kampf/waffen/Waffen.md') < actualBook.indexOf('book/anhang-waffentabellen.md'));
  assert.ok(actualBook.indexOf('book/anhang-waffentabellen.md') < actualBook.indexOf(weaponTables));
  assert.ok(actualBook.indexOf('book/auswahl-magie/index.md') < actualBook.indexOf('book/anhang-waffentabellen.md'));
  const segmentFilter = spawnSync("pandoc", ["--from=markdown+raw_html", "--to=typst", "--lua-filter", HEALTH_SEGMENT_FILTER], {
    input: "| Segment | <span class=\"health-segment--critical\">1.</span> | <span class=\"health-segment--safe\">7.+8.</span> |\n| --- | --- | --- |\n| **50 LeP** | 1-7 | 43-50 |\n",
    encoding: "utf8",
  });
  if (segmentFilter.error) throw new Error(`Could not run health segment filter test: ${segmentFilter.error.message}`);
  if (segmentFilter.status !== 0) throw new Error(segmentFilter.stderr || "Health segment filter test failed.");
  assert.match(segmentFilter.stdout, /fill: rgb\("#f89883"\)/);
  assert.match(segmentFilter.stdout, /fill: rgb\("#80fa99"\)/);
  const weaponFilter = spawnSync("pandoc", ["--from=markdown+raw_html", "--to=typst", "--standalone", "--metadata-file", PDF_LAYOUT_METADATA, "--lua-filter", PDF_TYPOGRAPHY_FILTER, "--lua-filter", WEAPON_TABLE_FILTER], {
    input: "[Tabellen](Waffen_nach_Talent.md)\n\n| **Waffenname** | **K** | **TP** | **RW** | **WM** | **Härte** | **Eigenschaften** |\n| --- | --- | --- | --- | --- | --- | --- |\n| **Probe** | 12 | 1W6 | 0 | 0/0 | 8 | [A](a),[B](b) |\n",
    encoding: "utf8",
  });
  if (weaponFilter.error) throw new Error(`Could not run weapon table filter test: ${weaponFilter.error.message}`);
  if (weaponFilter.status !== 0) throw new Error(weaponFilter.stderr || "Weapon table filter test failed.");
  assert.match(weaponFilter.stdout, /columns: \(22%, 6%, 10%, 6%, 8%, 8%, 40%\)/);
  assert.match(weaponFilter.stdout, /#show figure\.where\(kind: table\): it => block\(width: 100%, breakable: true, above: 2em, below: 1\.2em, inset: \(left: -1\.175cm, right: -1\.175cm\)\)/);
  assert.match(weaponFilter.stdout, /paper: "a4"/);
  assert.match(weaponFilter.stdout, /x: 1\.25in/);
  assert.match(weaponFilter.stdout, /\[A\],\s+#link\("b"\)\[B\]/);
  assert.match(weaponFilter.stdout, /#link\(<waffen-nach-talent>\)\[Tabellen\]/);
  const weaponAnchors = spawnSync("pandoc", ["--from=markdown+raw_html", "--to=typst", "--lua-filter", WEAPON_TABLE_FILTER], {
    input: '<a id="wf-leicht"></a>\n\n**Leicht:** Text.\n\n[Leicht](Waffen.md#wf-leicht) [Fehlt](Waffen.md#wf-fehlt) [Anders](Andere.md#wf-leicht)\n',
    encoding: "utf8",
  });
  if (weaponAnchors.error || weaponAnchors.status !== 0) throw new Error(weaponAnchors.stderr || weaponAnchors.error?.message || "Weapon anchor filter test failed.");
  assert.match(weaponAnchors.stdout, /<wf-leicht>/);
  assert.match(weaponAnchors.stdout, /#link\(<wf-leicht>\)\[Leicht\]/);
  assert.match(weaponAnchors.stdout, /#link\("Waffen\.md#wf-fehlt"\)\[Fehlt\]/);
  assert.match(weaponAnchors.stdout, /#link\("Andere\.md#wf-leicht"\)\[Anders\]/);
  assert.strictEqual(normalizeTableStarts("Text\n| A | B |\n| --- | --- |\n| 1 | 2 |"), "Text\n\n| A | B |\n| --- | --- |\n| 1 | 2 |");
  const htmlTable = '<table>\n<thead><tr><th colspan="2">Position</th><th>Kämpfer</th></tr></thead>\n<tbody><tr><td rowspan="2">Hoch</td><td><strong>Mut</strong><br>Vier</td><td><a href="#probe">Probe</a></td></tr>\n<tr><td><a href="https://example.com">Extern</a></td><td><a href="ziel.md#abschnitt">Datei</a></td></tr></tbody>\n</table>';
  const preparedHtml = prepareHtmlTables(`Vorher\n\n${htmlTable}\n\nNachher`);
  assert.match(preparedHtml, /~{3,}\{=html\}/);
  assert.strictEqual(prepareHtmlTables(`\`\`\`html\n${htmlTable}\n\`\`\``), `\`\`\`html\n${htmlTable}\n\`\`\``);
  assert.throws(() => prepareHtmlTables('<table>\n<tr><td>Text</td></tr>'), /HTML-Tabelle nicht geschlossen/);
  assert.equal(splitHtmlTableBlocks(`${htmlTable}\n\n${htmlTable}`).filter(item => item.table).length, 2);
  assert.equal(splitHtmlTableBlocks('<table\n class="probe">\n<tr><td>A</td></tr>\n</table>').filter(item => item.table).length, 1);
  assert.deepStrictEqual(splitHtmlTableBlocks('<table><tr><td>A</td></tr></table> **Danach**'), [
    { table: true, text: '<table><tr><td>A</td></tr></table>' }, { table: false, text: '**Danach**' }
  ]);
  const htmlNative = spawnSync('pandoc', ['--from=markdown+raw_html', '--to=native', '--lua-filter', HTML_TABLE_FILTER], { input: preparedHtml, encoding: 'utf8' });
  if (htmlNative.error || htmlNative.status !== 0) throw new Error(htmlNative.stderr || htmlNative.error?.message || 'HTML table import test failed.');
  assert.match(htmlNative.stdout, /ColSpan 2/);
  assert.match(htmlNative.stdout, /RowSpan 2/);
  assert.match(htmlNative.stdout, /Strong/);
  assert.match(htmlNative.stdout, /LineBreak/);
  assert.match(htmlNative.stdout, /"#probe"/);
  assert.match(htmlNative.stdout, /"https:\/\/example\.com"/);
  assert.match(htmlNative.stdout, /"ziel\.md#abschnitt"/);
  const htmlTypst = spawnSync('pandoc', ['--from=markdown+raw_html', '--to=typst', '--lua-filter', HTML_TABLE_FILTER, '--lua-filter', PDF_TYPOGRAPHY_FILTER], { input: preparedHtml, encoding: 'utf8' });
  if (htmlTypst.error || htmlTypst.status !== 0) throw new Error(htmlTypst.stderr || htmlTypst.error?.message || 'HTML table Typst test failed.');
  assert.match(htmlTypst.stdout, /colspan: 2/);
  assert.match(htmlTypst.stdout, /rowspan: 2/);
  assert.match(htmlTypst.stdout, /#link\(<probe>\)/);
  assert.match(htmlTypst.stdout, /#link\("https:\/\/example\.com"\)/);
  assert.match(htmlTypst.stdout, /#link\("ziel\.md#abschnitt"\)/);
  assert.match(renderPdfPageBreaks('Vorher\n<!-- pdf-pagebreak -->\nNachher'), /Vorher\n\n```\{=typst\}\n#pagebreak\(\)\n```\n\nNachher/);
  assert.strictEqual(renderPdfPageBreaks('```md\n<!-- pdf-pagebreak -->\n```'), '```md\n<!-- pdf-pagebreak -->\n```');
  assert.strictEqual(renderPdfPageBreaks('Text <!-- pdf-pagebreak --> Text'), 'Text <!-- pdf-pagebreak --> Text');
  assert.strictEqual(renderPdfPageBreaks(removeVaultOnlyBlocks('<!-- pdf-exclude:start -->\n<!-- pdf-pagebreak -->\n<!-- pdf-exclude:end -->\nText')), 'Text');
  assert.strictEqual(renderPdfPageBreaks('Vorher\n\n<!-- pdf-pagebreak -->\n\nNachher'), renderPdfPageBreaks('Vorher\n<!-- pdf-pagebreak -->\nNachher'));
  const design = extractPdfDesignSection('# Kapitel\n\n<!-- pdf-design:start -->\n\n## Designprinzipien\n\n### Ziel\n\nRegelidee\n\n<!-- pdf-design:end -->\n\n## Spielregel\n\nRegeltext');
  assert.throws(() => extractPdfDesignSection('<!-- pdf-design:start -->\nText'), /Ungültige pdf-design/);
  assert.strictEqual(design.design, '## Kapitel\n\n### Ziel\n\nRegelidee');
  assert.match(design.content, /## Spielregel\n\nRegeltext/);
  assert.doesNotMatch(design.content, /Regelidee|Designprinzipien/);
  assert.match(weaponFilter.stdout, /#block\(breakable: false\)/);
  const multilineCell = spawnSync('pandoc', ['--from=markdown+raw_html', '--to=typst', '--lua-filter', PDF_TYPOGRAPHY_FILTER], {
    input: '| Voraus | Vorteil |\n| --- | --- |\n| Attribut 6<br>Zauberer I<br>40 EP | Flexible Magie |\n', encoding: 'utf8'
  });
  if (multilineCell.error || multilineCell.status !== 0) throw new Error(multilineCell.stderr || multilineCell.error?.message || 'Table line break test failed.');
  assert.match(multilineCell.stdout, /Attribut 6\s+\\\s+Zauberer I\s+\\\s+40 EP/);
  const advantageTable = spawnSync('pandoc', ['--from=markdown+raw_html', '--to=typst', '--lua-filter', PDF_TYPOGRAPHY_FILTER], {
    input: '| **Voraussetzung** | **Vorteil** |\n| --- | --- |\n| Attribut 6<br>40 EP | **Probe** Regeltext |\n', encoding: 'utf8'
  });
  if (advantageTable.error || advantageTable.status !== 0) throw new Error(advantageTable.stderr || advantageTable.error?.message || 'Advantage table layout test failed.');
  assert.match(advantageTable.stdout, /columns: \(20%, 80%\)/);
  assert.match(advantageTable.stdout, /align: \(center,left,\)/);
  const vaultOnly = "Regeltext\n\n<!-- pdf-exclude:start -->\n\n- [Navigation](ziel.md)\n\n<!-- pdf-exclude:end -->\n\n- Reguläre Liste";
  assert.strictEqual(removeVaultOnlyBlocks(vaultOnly), "Regeltext\n\n- Reguläre Liste");
  assert.throws(() => removeVaultOnlyBlocks("<!-- pdf-exclude:start -->\nText"), /nicht geschlossen/);
  assert.throws(() => removeVaultOnlyBlocks("<!-- pdf-exclude:end -->"), /ohne Anfang/);
  assert.throws(() => removeVaultOnlyBlocks("<!-- pdf-exclude:start -->\n<!-- pdf-exclude:start -->"), /Verschachtelte/);
  const markerExample = "```md\n<!-- pdf-exclude:start -->\nText\n<!-- pdf-exclude:end -->\n```";
  assert.strictEqual(removeVaultOnlyBlocks(markerExample), markerExample);
  const combat = fs.readFileSync(path.join(VAULT, "rules/06_kampf/06_Kampf.md"), "utf8");
  const combatPdf = removeVaultOnlyBlocks(combat);
  assert.match(combatPdf, /Schleichnagriffe zählen immer/);
  assert.doesNotMatch(combatPdf, /\[Haupt Nebenwaffen\]\(Haupt_Nebenwaffen\.md\)/);
  const fencedTable = "```\nText\n| A | B |\n| --- | --- |\n```";
  assert.strictEqual(normalizeTableStarts(fencedTable), fencedTable);
  const largeWeapons = fs.readFileSync(path.join(VAULT, "rules/06_kampf/waffen/Waffen_nach_Talent.md"), "utf8");
  const largeWeaponFilter = spawnSync("pandoc", ["--from=markdown+raw_html", "--to=typst", "--lua-filter", WEAPON_TABLE_FILTER], {input: normalizeTableStarts(largeWeapons), encoding:"utf8"});
  if (largeWeaponFilter.error || largeWeaponFilter.status !== 0) throw new Error(largeWeaponFilter.stderr || largeWeaponFilter.error?.message || "Large weapon table test failed.");
  assert.ok((largeWeaponFilter.stdout.match(/columns: \(22%, 6%, 10%, 6%, 8%, 8%, 40%\)/g) || []).length > 0);
  assert.strictEqual(preserveIntentionalPdfSpacing("Erster Absatz\n\nZweiter Absatz"), "Erster Absatz\n\nZweiter Absatz");
  assert.strictEqual(preserveIntentionalPdfSpacing("Erster Absatz\n\n\nZweiter Absatz"), `Erster Absatz\n\n${EXTRA_PDF_SPACING}\n\nZweiter Absatz`);
  const fencedCode = "```\nErste Zeile\n\n\nZweite Zeile\n```\n\nDanach";
  assert.strictEqual(preserveIntentionalPdfSpacing(fencedCode), fencedCode);
  const nestedFenceExample = '````md\n```html\n\n\nBeispiel\n```\n````';
  assert.strictEqual(preserveIntentionalPdfSpacing(nestedFenceExample), nestedFenceExample);
  assert.strictEqual(normalizeTableStarts('```md\n```html\nText\n| A | B |\n| --- | --- |\n```'), '```md\n```html\nText\n| A | B |\n| --- | --- |\n```');
  write('html-link/target.md', '# Ziel\n');
  write('html-link/target space.md', '# Ziel\n');
  const htmlLinkFile = write('html-link/source.md', '<table>\n<tr><td><a href="target.md#ziel">Intern</a></td><td><a href=\'target%20space.md\'>Datei</a></td><td><a href="https://example.com">Extern</a></td></tr>\n</table>\n\n```html\n<table><tr><td><a href="beispiel-fehlt.md">Beispiel</a></td></tr></table>\n```\n');
  assert.doesNotThrow(() => validateLinks(vault));
  fs.writeFileSync(htmlLinkFile, '<table>\n<tr><td><a href="missing.md">Fehlt</a></td></tr>\n</table>\n');
  assert.throws(() => validateLinks(vault), /HTML link missing\.md/);
  const tooltipTarget = write('rules/waffen/Waffen.md', '<a id="wf-leicht"></a>\n\n**Leicht:** Text.\n');
  const tooltipSource = write('rules/waffen/Tabelle.md', '[Leicht](Waffen.md#wf-leicht)\n');
  const tooltipRules = resolveRuleTooltips([{ path: tooltipTarget, content: fs.readFileSync(tooltipTarget, 'utf8') }]);
  const tooltipAnchors = new Map([['wf-leicht', 'Leicht: Text.']]);
  const tooltipDiagnostics = [];
  assert.match(prepareTooltipContent(fs.readFileSync(tooltipSource, 'utf8'), tooltipSource, tooltipRules, tooltipAnchors, tooltipDiagnostics, vault), /\[Leicht\]\(https:\/\/rule-tooltip\.invalid\/wf-leicht\)/);
  assert.match(prepareTooltipContent(fs.readFileSync(tooltipTarget, 'utf8'), tooltipTarget, tooltipRules, tooltipAnchors, tooltipDiagnostics, vault), /\[\]\{#wf-leicht\}/);
  assert.equal(tooltipDiagnostics.length, 0);
  const wikiSource = write('rules/anders/Quelle.md', '');
  assert.ok(prepareTooltipContent('[[Waffen#wf-leicht|Leicht]]', wikiSource, tooltipRules, tooltipAnchors, tooltipDiagnostics, vault).includes(ruleTooltipUri('wf-leicht')));
  assert.match(prepareTooltipContent('[Unbekannt](Waffen.md#wf-unbekannt)', tooltipSource, tooltipRules, tooltipAnchors, tooltipDiagnostics, vault), /Waffen\.md#wf-unbekannt/);
  assert.equal(tooltipDiagnostics.length, 1);
  const advantageText = '<a id="kv-test"></a>\n\n### Vorteile\n\n| **Voraussetzung** | **Vorteil** |\n| --- | --- |\n| Mut 4 | **Gabe** Regeltext |\n';
  const advantageFile = write('rules/07_vorteile/kampf_vorteile/KV_Test.md', advantageText);
  const advantageSource = write('rules/07_vorteile/kampf_vorteile/Verweis.md', '[Gabe](KV_Test.md#kv-test)');
  const advantageFiles = [{path: 'rules/07_vorteile/kampf_vorteile/KV_Test.md', content: advantageText}];
  const rows = indexAdvantageRows(advantageFiles);
  const rowAnchors = new Map(rows.map(row => [row.anchor, row.text]));
  const linkedAdvantage = prepareTooltipContent('[Gabe](KV_Test.md#kv-test)', advantageSource, new Map(), rowAnchors, [], vault, advantageFiles);
  assert.ok(linkedAdvantage.includes(ruleTooltipUri(rows[0].anchor)));
  assert.ok(prepareTooltipContent('[Vorteil Gabe](KV_Test.md#kv-test)', advantageSource, new Map(), rowAnchors, [], vault, advantageFiles).includes(ruleTooltipUri(rows[0].anchor)));
  assert.ok(prepareTooltipContent('[Gabe](KV_Test.md)', advantageSource, new Map(), rowAnchors, [], vault, advantageFiles).includes(ruleTooltipUri(rows[0].anchor)));
  assert.ok(prepareTooltipContent('<a href="KV_Test.md#kv-test">Gabe</a>', advantageSource, new Map(), rowAnchors, [], vault, advantageFiles).includes(ruleTooltipUri(rows[0].anchor)));
  assert.ok(!prepareTooltipContent('[Vorteile](KV_Test.md#kv-test)', advantageSource, new Map(), rowAnchors, [], vault, advantageFiles).includes('rule-tooltip.invalid'));
  const anchoredAdvantage = prepareTooltipContent(insertAdvantageAnchor(fs.readFileSync(advantageFile, 'utf8'), rows[0]), advantageFile, new Map(), rowAnchors, [], vault, advantageFiles);
  assert.ok(anchoredAdvantage.includes(ruleTooltipTargetUri(rows[0].anchor)));
  const multiText = '<a id="subsec-av-gruppe"></a>\n\n### Resistenz\n\n**Regel:** Schutz.\n\n### Immunität\n\n**Regel:** Mehr Schutz.\n';
  const multiFile = write('rules/07_vorteile/allgemeine_vorteile/AV_Test.md', multiText);
  const multiFiles = [{path: 'rules/07_vorteile/allgemeine_vorteile/AV_Test.md', content: multiText}];
  const sections = indexMultiAdvantageSections([{path: multiFile, content: multiText}]);
  const sectionAnchors = new Map(sections.map(section => [section.anchor, section.text]));
  const multiLink = prepareTooltipContent('[Resistenz](AV_Test.md#subsec-av-gruppe)', multiFile, new Map(), sectionAnchors, [], vault, multiFiles, sections);
  assert.ok(multiLink.includes(ruleTooltipUri(sections.find(section => section.label === 'Resistenz').anchor)));
  assert.ok(!prepareTooltipContent('[Gruppe](AV_Test.md#subsec-av-gruppe)', multiFile, new Map(), sectionAnchors, [], vault, multiFiles, sections).includes('rule-tooltip.invalid'));
  fs.rmSync(temporary, { recursive: true, force: true });
}

async function main() {
  const command = process.argv[2];
  try {
    if (command === "assign-ids") console.log(`Updated ${assignIds().length} rule notes.`);
    else if (command === "validate") console.log(`Validated ${validateMetadata()} IDs and ${validateLinks()} links.`);
    else if (command === "resolve-book") console.log(resolveConfiguredBook().files.map(file => path.relative(ROOT, file).replace(/\\/g, "/")).join("\n"));
    else if (command === "build-pdf") {
      const result = await buildPdf();
      console.log(`Built ${path.relative(ROOT, result.output)} from ${result.files.length} Markdown files.`);
    } else if (command === "export-rag") console.log(`Exported ${exportRag()} citation records.`);
    else if (command === "self-test") { selfTest(); console.log("Rulebook tool tests passed."); }
    else throw new Error("Usage: rulebook-tools.js <assign-ids|validate|resolve-book|build-pdf|export-rag|self-test>");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) main();

module.exports = { assignIds, buildPdf, exportRag, normalizeTableStarts, prepareHtmlTables, prepareTooltipContent, resolveBookTree, validateLinks, validateMetadata };
