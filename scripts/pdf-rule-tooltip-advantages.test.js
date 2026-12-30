'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { indexAdvantageRows, resolveAdvantageTooltip, insertAdvantageAnchor } =
  require('./pdf-rule-tooltip-advantages');

const path = 'vault/rules/07_vorteile/kampstile/Test.md';
const content = [
  '<a id="gruppe"></a>',
  '| **Voraussetzung** | **Test(GE)** |',
  '| --- | --- |',
  '| **Bedingungen** | **Zwei Waffen** |',
  '| **Attribut 4**<br>**20EP** | **Test I** +1VT. Siehe [Regel](../a_(b).md). |',
  '| **Attribut 6**<br>**40EP** | **Test II** Mehr Text. |',
  '',
  '| **Voraussetzung** | **Vorteil** |',
  '| --- | --- |',
  '| **60EP**<br>**Test I** | **Anderer Vorteil** Wirkung. |'
].join('\r\n');

test('resolve exactly by path and visible label, retaining all prerequisites and rule text', () => {
  const files = [{ path, content }];
  const row = resolveAdvantageTooltip(files, { path, anchor: 'gruppe', label: 'Test I' });
  assert.equal(row.line, 4);
  assert.match(row.text, /Bedingungen: Zwei Waffen/u);
  assert.match(row.text, /Voraussetzung: Attribut 4\n20EP/u);
  assert.match(row.text, /Test I \+1VT\. Siehe Regel\./u);
  assert.equal(resolveAdvantageTooltip(files, { path, anchor: 'gruppe', label: 'test I' }), null);
  assert.equal(resolveAdvantageTooltip(files, { path, anchor: 'gruppe', label: 'Test' }), null);
  assert.equal(resolveAdvantageTooltip(files, { path: 'other.md', label: 'Test I' }), null);
});

test('synthetic anchor is stable across line shifts and insertion preserves CRLF', () => {
  const [row] = indexAdvantageRows([{ path, content }]);
  const shifted = indexAdvantageRows([{ path, content: '\r\n' + content }])[0];
  assert.equal(row.anchor, shifted.anchor);
  const updated = insertAdvantageAnchor(content, row);
  assert.ok(updated.includes('[]{#' + row.anchor + '}**Test I**'));
  assert.equal(updated.split('\r\n').length, content.split('\r\n').length);
  assert.throws(() => insertAdvantageAnchor(content.replace('**Test I**', '**Falsch**'), row));
});

test('duplicate labels and malformed or fenced tables do not resolve', () => {
  const table = '| **Voraussetzung** | **Vorteil** |\n| --- | --- |\n| **20EP** | **A** Text. |';
  const dup = table + '\n| **40EP** | **A** Anderer Text. |';
  assert.equal(resolveAdvantageTooltip([{ path, content: '<a id="gruppe"></a>\n' + dup }],
    { path, anchor: 'gruppe', label: 'A' }), null);
  assert.deepEqual(indexAdvantageRows([{ path, content: '~~~\n' + table + '\n~~~' }]), []);
  assert.deepEqual(indexAdvantageRows([{ path, content: table + '\n| kaputt |' }]), []);
});

test('requires a unique explicit anchor and restricts rows to its section', () => {
  const table = '| **Voraussetzung** | **Vorteil** |\n| --- | --- |\n| **20EP** | **A** Text. |';
  const other = table.replace('**A**', '**B**');
  const source = '<a id="eins"></a>\n\n### Eins\n\n' + table +
    '\n\n<a id="zwei"></a>\n\n### Zwei\n\n' + other;
  const files = [{ path, content: source }];
  assert.equal(resolveAdvantageTooltip(files, { path, anchor: 'eins', label: 'A' }).label, 'A');
  assert.equal(resolveAdvantageTooltip(files, { path, anchor: 'zwei', label: 'B' }).label, 'B');
  assert.equal(resolveAdvantageTooltip(files, { path, anchor: 'eins', label: 'B' }), null);
  assert.equal(resolveAdvantageTooltip(files, { path, anchor: 'fehlt', label: 'A' }), null);
  assert.equal(resolveAdvantageTooltip(files, { path, label: 'A' }), null);
  assert.equal(resolveAdvantageTooltip([{ path, content: source + '\n<a id="eins"></a>' }],
    { path, anchor: 'eins', label: 'A' }), null);
});

test('section ends at peer heading and ignores fenced anchors', () => {
  const source = '<a id="eins"></a>\n### Eins\n\n~~~\n<a id="fake"></a>\n~~~\n' +
    '### Zwei\n| **Voraussetzung** | **Vorteil** |\n| --- | --- |\n| **20EP** | **B** Text. |';
  assert.equal(resolveAdvantageTooltip([{ path, content: source }],
    { path, anchor: 'eins', label: 'B' }), null);
  assert.equal(resolveAdvantageTooltip([{ path, content: source }],
    { path, anchor: 'fake', label: 'B' }), null);
});

test('resolves campaign style and subsec group anchors with exact or qualified labels', () => {
  const stylePath = 'rules/07_vorteile/kampstile/Reiterkampf.md';
  const combatPath = 'rules/07_vorteile/kampf_vorteile/KV_CH.md';
  const files = [
    { path: stylePath, content: '<a id="ks-reiterkampf"></a>\n### Reiterkampf\n' +
      '| **Voraussetzung** | **Reiterkampf(GE oder KK)** |\n| --- | --- |\n' +
      '| **20EP** | **Reiterkampf II** Wirkung. |' },
    { path: combatPath, content: '<a id="subsec-ch-vorteile"></a>\n### CH-Vorteile\n' +
      '| **Voraussetzung** | **CH** |\n| --- | --- |\n| **120EP** | **Anführer** Wirkung. |' }
  ];
  assert.equal(resolveAdvantageTooltip(files, { path: stylePath, anchor: 'ks-reiterkampf',
    label: 'Reiterkampf II' }).label, 'Reiterkampf II');
  for (const label of ['Anführer', 'Vorteil Anführer', 'Kampfvorteil Anführer']) {
    assert.equal(resolveAdvantageTooltip(files, { path: combatPath, anchor: 'subsec-ch-vorteile',
      label }).label, 'Anführer');
  }
  assert.equal(resolveAdvantageTooltip(files, { path: combatPath, anchor: 'subsec-ch-vorteile',
    label: 'anführer' }), null);
});

test('rejects ambiguous qualified labels and files outside known advantage directories', () => {
  const source = '<a id="gruppe"></a>\n| **Voraussetzung** | **Vorteil** |\n| --- | --- |\n' +
    '| **20EP** | **A** Text. |\n| **40EP** | **Vorteil A** Text. |';
  assert.equal(resolveAdvantageTooltip([{ path, content: source }],
    { path, anchor: 'gruppe', label: 'Vorteil A' }), null);
  const other = 'rules/other.md';
  assert.equal(resolveAdvantageTooltip([{ path: other, content: source }],
    { path: other, anchor: 'gruppe', label: 'A' }), null);
});

test('resolves a unique row without a fragment and rejects ambiguous or group labels', () => {
  const files = [{ path, content }];
  assert.equal(resolveAdvantageTooltip(files, { path, anchor: '', label: 'Test II' }).label, 'Test II');
  assert.equal(resolveAdvantageTooltip(files, { path, anchor: '', label: 'Vorteil' }), null);
  const duplicate = content + '\n\n| **Voraussetzung** | **Vorteil** |\n| --- | --- |\n' +
    '| **20EP** | **Test II** Andere Wirkung. |';
  assert.equal(resolveAdvantageTooltip([{ path, content: duplicate }],
    { path, anchor: '', label: 'Test II' }), null);
});

test('indexes supernatural advantages and traditions under their group anchors', () => {
  const base = 'vault/rules/09_Super_Skill/Super_Vorteile/';
  const advantage = base + 'gemiensame_vorteile/SV_FF.md';
  const style = base + 'super_stile/domaene.md';
  const wizard = base + 'zauberer_vorteile/ZV_IN.md';
  const files = [
    { path: advantage, content: '<a id="zv-ff"></a>\n| **Voraussetzung** | **FF** |\n' +
      '| --- | --- |\n| **60EP** | **Reaktivierung** Regel. |' },
    { path: style, content: '<a id="stil-spezialist"></a>\n| **Voraussetzung** | **Tradition** |\n' +
      '| --- | --- |\n| **20EP** | **Tradition der Spezialisierten I** Regel. |' },
    { path: wizard, content: '<a id="zv-in"></a>\n| **Voraussetzung** | **IN** |\n' +
      '| --- | --- |\n| **80EP** | **Flinke Magie** Regel. |' }
  ];
  assert.equal(resolveAdvantageTooltip(files, { path: advantage, anchor: 'zv-ff',
    label: 'Reaktivierung' }).label, 'Reaktivierung');
  assert.equal(resolveAdvantageTooltip(files, { path: style, anchor: 'stil-spezialist',
    label: 'Tradition der Spezialisierten I' }).label, 'Tradition der Spezialisierten I');
  assert.equal(resolveAdvantageTooltip(files, { path: wizard, anchor: 'zv-in',
    label: 'Vorteil Flinke Magie' }).label, 'Flinke Magie');
});

test('accepts empty supernatural table header cell without guessing row names', () => {
  const path = 'rules/09_Super_Skill/Super_Vorteile/zauberer_vorteile/ZV_allg.md';
  const content = '<a id="zv-ff"></a>\n| **Voraussetzung** |  |\n| --- | --- |\n' +
    '| **60EP** | **Reaktivierung** Regel. |\n| **80EP** | Ohne Namen. |';
  const rows = indexAdvantageRows([{ path, content }]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].label, 'Reaktivierung');
  assert.equal(resolveAdvantageTooltip([{ path, content }], { path, anchor: 'zv-ff',
    label: 'Ohne Namen' }), null);
});
