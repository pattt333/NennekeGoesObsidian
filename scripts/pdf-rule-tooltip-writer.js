const { PDFName, PDFString, PDFHexString, PDFNumber, PDFDict, PDFRef, PDFArray } = require('pdf-lib');

const name = PDFName.of;
const PREFIX = 'https://rule-tooltip.invalid/';

function ruleTooltipUri(id) {
  return PREFIX + encodeURIComponent(id);
}

function ruleTooltipTargetUri(id) {
  return PREFIX + 'target/' + encodeURIComponent(id);
}

function targetMarkerId(uri) {
  const prefix = PREFIX + 'target/';
  if (!uri.startsWith(prefix)) return undefined;
  try {
    const id = decodeURIComponent(uri.slice(prefix.length));
    return id && ruleTooltipTargetUri(id) === uri ? id : undefined;
  } catch {
    return undefined;
  }
}

function markerId(uri) {
  if (uri.startsWith(PREFIX + 'target/')) return undefined;
  if (!uri.startsWith(PREFIX)) return undefined;
  try {
    const id = decodeURIComponent(uri.slice(PREFIX.length));
    return id && ruleTooltipUri(id) === uri ? id : undefined;
  } catch {
    return undefined;
  }
}

// rules maps IDs to { text, destination }, where destination is a pdf-lib
// PDF object suitable for the D entry of a GoTo action in this document.
function convertRuleTooltips(document, rules) {
  const ctx = document.context;
  let form = document.catalog.lookup(name('AcroForm'));
  if (form && !(form instanceof PDFDict)) throw new Error('Invalid AcroForm');
  let fields = form?.lookup(name('Fields'));
  if (fields && !(fields instanceof PDFArray)) throw new Error('Invalid AcroForm Fields');
  const usedNames = new Set();
  const visited = new Set();
  function collectFields(array) {
    if (!(array instanceof PDFArray) || visited.has(array)) return;
    visited.add(array);
    for (let i = 0; i < array.size(); i++) {
      const field = ctx.lookup(array.get(i));
      if (!(field instanceof PDFDict)) continue;
      const title = field.lookup(name('T'));
      if (title instanceof PDFString || title instanceof PDFHexString) usedNames.add(title.decodeText());
      collectFields(field.lookup(name('Kids')));
    }
  }
  collectFields(fields);
  // Typst emits direct destination arrays, discarding the anchor identifier.
  // Invisible target links carry that identifier and their layout position.
  const targets = new Map();
  const targetAnnotations = [];
  for (const page of document.getPages()) {
    const annots = page.node.Annots();
    if (!annots) continue;
    for (let i = annots.size() - 1; i >= 0; i--) {
      const annot = ctx.lookup(annots.get(i));
      if (!(annot instanceof PDFDict) || annot.get(name('Subtype')) !== name('Link')) continue;
      const action = annot.lookup(name('A'));
      if (!(action instanceof PDFDict) || action.get(name('S')) !== name('URI')) continue;
      const uri = action.lookup(name('URI'));
      if (!(uri instanceof PDFString || uri instanceof PDFHexString)) continue;
      const id = targetMarkerId(uri.decodeText());
      if (!id) continue;
      const rect = annot.lookup(name('Rect'));
      if (rect instanceof PDFArray && rect.size() === 4) {
        const x = ctx.lookup(rect.get(0));
        const top = ctx.lookup(rect.get(3));
        if (x instanceof PDFNumber && top instanceof PDFNumber) {
          // Duplicate targets are ambiguous and must never be selected.
          targets.set(id, targets.has(id) ? null : ctx.obj([page.ref, 'XYZ', x, top, null]));
        }
      }
      targetAnnotations.push({ annots, index: i });
    }
  }
  // Validate source markers before modifying any annotations.
  for (const page of document.getPages()) {
    const annots = page.node.Annots();
    if (!annots) continue;
    for (let i = 0; i < annots.size(); i++) {
      const annot = ctx.lookup(annots.get(i));
      if (!(annot instanceof PDFDict) || annot.get(name('Subtype')) !== name('Link')) continue;
      const action = annot.lookup(name('A'));
      if (!(action instanceof PDFDict) || action.get(name('S')) !== name('URI')) continue;
      const uri = action.lookup(name('URI'));
      if (!(uri instanceof PDFString || uri instanceof PDFHexString)) continue;
      const id = markerId(uri.decodeText());
      if (!id) continue;
      const rule = rules.get(id);
      const tooltip = typeof rule === 'string' ? rule : rule?.text;
      const destination = rule?.destination || targets.get(id);
      const resolved = destination && ctx.lookup(destination);
      if (typeof tooltip !== 'string' || !(resolved instanceof PDFArray ||
          resolved instanceof PDFString || resolved instanceof PDFHexString || resolved instanceof PDFName)) {
        throw new Error('Missing or ambiguous rule tooltip target: ' + id);
      }
    }
  }
  // Entries were collected in descending index order for each page.
  for (const { annots, index } of targetAnnotations) annots.remove(index);
  let count = 0;
  let serial = 0;
  for (const page of document.getPages()) {
    const annots = page.node.Annots();
    if (!annots) continue;
    for (let i = 0; i < annots.size(); i++) {
      let ref = annots.get(i);
      const annot = ctx.lookup(ref);
      if (!(annot instanceof PDFDict) || annot.get(name('Subtype')) !== name('Link')) continue;
      const action = annot.lookup(name('A'));
      const originalDest = annot.get(name('Dest')) ||
        (action instanceof PDFDict && action.get(name('S')) === name('GoTo') ? action.get(name('D')) : undefined);
      function destinationName(value) {
        const obj = ctx.lookup(value);
        return obj instanceof PDFString || obj instanceof PDFHexString || obj instanceof PDFName
          ? obj.decodeText() : undefined;
      }
      let rule = rules.get(destinationName(originalDest));
      let dest = originalDest;
      let marker = false;
      if (!rule && action instanceof PDFDict && action.get(name('S')) === name('URI')) {
        const uri = action.lookup(name('URI'));
        if (uri instanceof PDFString || uri instanceof PDFHexString) {
          const id = markerId(uri.decodeText());
          if (id) {
            rule = rules.get(id);
            dest = rule?.destination || targets.get(id);
            marker = true;
          }
        }
      }
      const tooltip = typeof rule === 'string' ? rule : rule?.text;
      const resolvedDest = dest && ctx.lookup(dest);
      if (typeof tooltip !== 'string' || !(resolvedDest instanceof PDFArray ||
          resolvedDest instanceof PDFString || resolvedDest instanceof PDFHexString ||
          resolvedDest instanceof PDFName)) continue;
      let fieldName;
      do { fieldName = 'ruleTooltip' + serial++; } while (usedNames.has(fieldName));
      usedNames.add(fieldName);
      annot.set(name('Subtype'), name('Widget'));
      annot.set(name('FT'), name('Btn'));
      annot.set(name('Ff'), PDFNumber.of(65536));
      annot.set(name('T'), PDFString.of(fieldName));
      annot.set(name('TU'), PDFHexString.fromText(tooltip));
      annot.set(name('P'), page.ref);
      if (marker || annot.has(name('Dest'))) annot.set(name('A'), ctx.obj({ S: 'GoTo', D: dest }));
      annot.delete(name('Dest'));
      annot.delete(name('Contents'));
      if (!(ref instanceof PDFRef)) {
        ref = ctx.register(annot);
        annots.set(i, ref);
      }
      if (!form) {
        form = ctx.obj({ Fields: [], NeedAppearances: false });
        document.catalog.set(name('AcroForm'), ctx.register(form));
      }
      if (!fields) {
        fields = ctx.obj([]);
        form.set(name('Fields'), fields);
      }
      fields.push(ref);
      count++;
    }
  }
  return count;
}

module.exports = { ruleTooltipUri, ruleTooltipTargetUri, convertRuleTooltips };

