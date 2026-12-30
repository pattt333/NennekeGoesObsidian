const test = require('node:test');
const assert = require('node:assert/strict');
const { PDFDocument, PDFName, PDFString, PDFHexString, PDFDict } = require('pdf-lib');
const { ruleTooltipUri, ruleTooltipTargetUri, convertRuleTooltips } = require('./pdf-rule-tooltip-writer');
const n = PDFName.of;

test('converts matching fragments, preserves actions and existing fields and unrelated links', async () => {
  const doc = await PDFDocument.create();
  const page = doc.addPage();
  const target = doc.addPage();
  const ctx = doc.context;
  const form = doc.getForm();
  form.createTextField('ruleTooltip0');
  const dest = PDFString.of('ziel');
  const action = ctx.obj({ S: 'GoTo', D: dest });
  const links = [
    ctx.obj({ Type: 'Annot', Subtype: 'Link', Rect: [0, 0, 20, 10], Dest: dest }),
    ctx.obj({ Type: 'Annot', Subtype: 'Link', Rect: [0, 10, 20, 20], A: action }),
    ctx.obj({ Type: 'Annot', Subtype: 'Link', Rect: [0, 20, 20, 30], A: { S: 'URI', URI: PDFString.of('https://example.org') } }),
    ctx.obj({ Type: 'Annot', Subtype: 'Link', Rect: [0, 30, 20, 40], A: { S: 'URI', URI: PDFString.of('https://example.org/other') } })
  ];
  const refs = links.map(link => ctx.register(link));
  page.node.set(n('Annots'), ctx.obj(refs));
  assert.equal(convertRuleTooltips(doc, new Map([['ziel', 'Größe – Würfel 🐉']])), 2);
  assert.equal(links[0].lookup(n('TU')).decodeText(), 'Größe – Würfel 🐉');
  assert.equal(links[1].get(n('A')), action);
  assert.equal(links[0].lookup(n('A')).get(n('D')), dest);
  assert.equal(links[2].get(n('Subtype')), n('Link'));
  assert.equal(links[3].get(n('Subtype')), n('Link'));
  assert.notEqual(links[0].lookup(n('T')).decodeText(), 'ruleTooltip0');
  const reloaded = await PDFDocument.load(await doc.save());
  assert.equal(reloaded.getForm().getFields().length, 3);
  assert.equal(convertRuleTooltips(reloaded, new Map([['ziel', 'again']])), 0);
});

test('marker requires a destination and replaces URI with GoTo', async () => {
  const doc = await PDFDocument.create();
  const page = doc.addPage();
  const target = doc.addPage();
  const ctx = doc.context;
  const dest = ctx.obj([target.ref, 'Fit']);
  const annot = ctx.obj({ Subtype: 'Link', Rect: [0, 0, 10, 10],
    A: { S: 'URI', URI: PDFHexString.fromText(ruleTooltipUri('R 1/ä')) } });
  page.node.set(n('Annots'), ctx.obj([ctx.register(annot)]));
  assert.throws(() => convertRuleTooltips(doc, new Map([['R 1/ä', { text: 'Regel' }]])), /Missing or ambiguous/);
  assert.equal(convertRuleTooltips(doc, new Map([['R 1/ä', { text: 'Regel', destination: dest }]])), 1);
  assert.equal(annot.lookup(n('A')).get(n('S')), n('GoTo'));
  assert.equal(annot.lookup(n('A')).get(n('D')), dest);
  assert.ok(doc.catalog.lookup(n('AcroForm')) instanceof PDFDict);
  await PDFDocument.load(await doc.save());
});

test('resolves target markers and removes them, rejecting duplicate targets', async () => {
  const doc = await PDFDocument.create();
  const page = doc.addPage();
  const ctx = doc.context;
  const link = uri => ctx.register(ctx.obj({ Subtype: 'Link', Rect: [10, 20, 12, 30],
    A: { S: 'URI', URI: PDFString.of(uri) } }));
  const source = link(ruleTooltipUri('ziel'));
  const target = link(ruleTooltipTargetUri('ziel'));
  const duplicate = link(ruleTooltipTargetUri('ziel'));
  const annots = ctx.obj([source, target, duplicate]);
  page.node.set(n('Annots'), annots);
  const rules = new Map([['ziel', 'Größe']]);
  assert.throws(() => convertRuleTooltips(doc, rules), /Missing or ambiguous/);
  assert.equal(annots.size(), 3);
  annots.remove(2);
  assert.equal(convertRuleTooltips(doc, rules), 1);
  assert.equal(annots.size(), 1);
  const widget = ctx.lookup(source);
  assert.equal(widget.lookup(n('A')).lookup(n('D')).get(0), page.ref);
  await PDFDocument.load(await doc.save());
});
