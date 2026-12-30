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
