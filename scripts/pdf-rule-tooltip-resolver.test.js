'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveRuleTooltips, tooltipKey, indexMultiAdvantageSections, insertMultiAdvantageAnchor } =
  require('./pdf-rule-tooltip-resolver');

test('maneuver subsec anchors resolve individual rules but not chapter headings', () => {
  const file = 'vault/rules/06_kampf/kampfmanover/Test.md';
  const content = '<a id="subsec-gruppe"></a>\n\n### Gruppe\n\n<a id="subsec-inspirierender-angriff"></a>\n\n#### Inspirierender Angriff\n\n**Wirkung:** Text.\n';
  const rules = resolveRuleTooltips([{path:file,content}]);
  assert.ok(rules.has(tooltipKey(file, 'subsec-inspirierender-angriff')));
  assert.ok(!rules.has(tooltipKey(file, 'subsec-gruppe')));
});

test('preserves all paragraphs and labels, Unicode and readable links', () => {
  const path = 'vault\\rules\\06_kampf\\kampfmanover\\Basismanover.md';
  const rules = resolveRuleTooltips([{ path, content: [
    '<a id="subsubsec-stoss"></a>',
    '#### Stoß (AT−2)',
    '',
    '**Wirkung:** Äußerst kräftig, siehe [die Regel](../Regel_(alt).md).',
    '',
    'Auch [[Waffen#Eigenschaften|Eigenschaften]] und &amp; bleiben.',
    '',
    '**Voraussetzungen:** Größe 2',
    '<a id="subsubsec-neu"></a>',
    '#### Neu',
    'Anderer Text.'
  ].join('\r\n') }]);
  assert.equal(rules.size, 2);
  assert.equal(rules.get(tooltipKey(path, 'subsubsec-stoss')),
    'Stoß (AT−2)\n\nWirkung: Äußerst kräftig, siehe die Regel.\n\nAuch Eigenschaften und & bleiben.\n\nVoraussetzungen: Größe 2');
});

test('stops at any anchor or heading of equal or higher level', () => {
  const path = 'kampfmanover/test.md';
  const rules = resolveRuleTooltips([{ path, content: [
    '<a id="subsubsec-a"></a>', '#### A', 'Text',
    '##### Details', 'Mehr Text',
    '#### Gruppe', 'Nicht übernehmen',
    '<a id="subsubsec-b"></a>', '#### B', 'Text B',
    '<a id="sec-gruppe"></a>', '### Gruppe', 'Nicht übernehmen'
  ].join('\n') }]);
  assert.match(rules.get(tooltipKey(path, 'subsubsec-a')), /Mehr Text$/u);
  assert.equal(rules.get(tooltipKey(path, 'subsubsec-b')), 'B\nText B');
  assert.equal(rules.size, 2);
});

test('weapon properties can start with bold labels or multiline bodies', () => {
  const path = 'Waffen.md';
  const rules = resolveRuleTooltips([{ path, content: [
    '<a id="wf-phalanx"></a>', '**Phalanx:** Erste Zeile.',
    '', 'Zweiter Absatz.', '<a id="wf-schild"></a>',
    '**Schild:**', 'Text.', '', '---', '',
    '**Regelbuchnavigation:** [Weg](ziel.md)'
  ].join('\n') }]);
  assert.equal(rules.get('Waffen.md#wf-phalanx'), 'Phalanx: Erste Zeile.\n\nZweiter Absatz.');
  assert.equal(rules.get('Waffen.md#wf-schild'), 'Schild:\nText.');
});

test('excludes unrelated sections, groups, tables without anchors and fenced examples', () => {
  const rules = resolveRuleTooltips([
    { path: 'liturgien.md', content: '<a id="subsubsec-segen"></a>\n#### Segen\nText' },
    { path: 'kampfmanover/test.md', content: [
      '<a id="subsec-gruppe"></a>', '### Gruppe', '| Name | Regel |',
      '~~~markdown', '<a id="subsubsec-fake"></a>', '#### Fake', '~~~',
      '<a id="subsubsec-echt"></a>', '#### Echt', 'Regel'
    ].join('\n') }
  ]);
  assert.deepEqual([...rules.keys()], ['kampfmanover/test.md#subsubsec-echt']);
});

test('duplicate IDs within a file fail instead of silently replacing text', () => {
  assert.throws(() => resolveRuleTooltips([{ path: 'Waffen.md', content:
    '<a id="wf-a"></a>\nA\n<a id="wf-a"></a>\nB' }]), /Doppelter Regelanker/u);
});

test('individual general advantage retains all paragraphs, examples and costs', () => {
  const path = 'vault/rules/07_vorteile/allgemeine_vorteile/AV_Beispiel.md';
  const rules = resolveRuleTooltips([{ path, content: [
    '---', 'type: rule', '---', '<!-- Source -->',
    '<a id="subsec-av-beispiel"></a>', '', '### Beispiel', '',
    '**Regel:** Erste Wirkung.', '', 'Zweiter Absatz.', '',
    '- Wald: 20 EP', '- Schnee: 40 EP', '',
    '**Voraussetzungen:** keine', '', '**EP-Wert:** 40', '',
    '---', '', '**Regelbuchnavigation:** [Weiter](next.md)'
  ].join('\n') }]);
  const text = rules.get(tooltipKey(path, 'subsec-av-beispiel'));
  assert.match(text, /^Beispiel\n\nRegel: Erste Wirkung\./u);
  assert.match(text, /Zweiter Absatz\./u);
  assert.match(text, /Schnee: 40 EP/u);
  assert.match(text, /EP-Wert: 40$/u);
  assert.doesNotMatch(text, /Regelbuchnavigation|Weiter/u);
});

test('excludes multi-rule advantages, group tables and misplaced anchors', () => {
  const prefix = 'vault/rules/07_vorteile/allgemeine_vorteile/';
  const rules = resolveRuleTooltips([
    { path: prefix + 'AV_Res.md', content: '<a id="subsec-av-res"></a>\n### Resistenz\n**Regel:** A\n### Immunität\n**Regel:** B' },
    { path: prefix + 'AV_Gruppe.md', content: '<a id="subsec-av-gruppe"></a>\n### Vorteile\n| Name | EP |\n| --- | --- |' },
    { path: 'vault/rules/07_vorteile/AV_Falsch.md', content: '<a id="subsec-av-falsch"></a>\n### Falsch\n**Regel:** A' }
  ]);
  assert.equal(rules.size, 0);
});

test('indexes independent AV sections without navigation or neighboring rules', () => {
  const path = 'vault/rules/07_vorteile/allgemeine_vorteile/AV_ResGifte.md';
  const content = [
    '<a id="subsec-av-resistenz-immunitat-gifte"></a>', '', '### Resistenz Gifte', '',
    '**Regel:** Erste Wirkung.', '', 'Weiterer Absatz.', '', '**EP-Wert:** 40', '',
    '### Immunität Gifte', '', '**Regel:** Zweite Wirkung.', '',
    '#### Details', 'Zusatz.', '', '**Voraussetzungen:** Resistenz Gifte', '',
    '---', '', '**Regelbuchnavigation:** [Weiter](next.md)'
  ].join('\r\n');
  const sections = indexMultiAdvantageSections([{ path, content }]);
  assert.equal(sections.length, 2);
  assert.equal(sections[0].label, 'Resistenz Gifte');
  assert.match(sections[0].text, /Weiterer Absatz\.[\s\S]*EP-Wert: 40/u);
  assert.doesNotMatch(sections[0].text, /Immunität/u);
  assert.match(sections[1].text, /Details[\s\S]*Zusatz\./u);
  assert.doesNotMatch(sections[1].text, /Regelbuchnavigation|Weiter|---/u);
  const updated = insertMultiAdvantageAnchor(content, sections[1]);
  assert.ok(updated.includes('[]{#' + sections[1].anchor + '}\r\n\r\n### Immunität Gifte'));
  assert.throws(() => insertMultiAdvantageAnchor(content.replace('### Immunität Gifte', '### Anders'), sections[1]));
  assert.equal(indexMultiAdvantageSections([{ path: path.replace('vault/', ''), content }])[1].anchor,
    sections[1].anchor);
});

test('rejects duplicate headings, unmarked sections and unrelated files', () => {
  const path = 'rules/07_vorteile/allgemeine_vorteile/AV_Test.md';
  const content = '### A\n**Regel:** A\n### A\n**Regel:** B\n### Gruppe\nKein Regeltext';
  assert.deepEqual(indexMultiAdvantageSections([{ path, content }]), []);
  assert.deepEqual(indexMultiAdvantageSections([{ path: 'other.md', content }]), []);
});
