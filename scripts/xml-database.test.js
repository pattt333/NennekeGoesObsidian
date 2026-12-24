'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {parseDatabase, updateEntry} = require('./xml-database');

const sample = `<?xml version='1.0' encoding='UTF-8'?>
<!DOCTYPE xsl:stylesheet [<!ENTITY nbsp "&#160;">]>
<Datenbank>
  <Einstellung name="Skript">print(&quot;unverändert&quot;)</Einstellung>
  <Vorteil name="Einkommen I" kosten="20" script="x &lt; 4">Alt &amp; Text&nbsp;</Vorteil>
  <Regel name="Einkommen I" voraussetzungen="">Andere Kategorie</Regel>
  <Remove typ="Vorteil" name="Fremd" />
</Datenbank>\n`;

test('Original bleibt unangetastet und Namen werden nach XML-Typ unterschieden', () => {
  const {entries} = parseDatabase(sample);
  assert.equal(entries.length, 4);
  assert.equal(entries.find(e => e.type === 'Vorteil').text, 'Alt & Text\u00a0');
  assert.equal(entries.find(e => e.type === 'Regel').text, 'Andere Kategorie');
  assert.equal(sample.includes('<!ENTITY nbsp "&#160;">'), true);
});

test('ersetzt ausschließlich das gewählte Attribut oder den Text und maskiert XML-Zeichen', () => {
  const changed = updateEntry(sample, {type:'Vorteil', name:'Einkommen I', field:'kosten', value:'5'});
  assert.equal(changed, sample.replace('kosten="20"', 'kosten="5"'));
  const text = updateEntry(changed, {type:'Vorteil', name:'Einkommen I', field:'text', value:'Neu <Alt> & "Zitat"'});
  assert.equal(text, changed.replace('Alt &amp; Text&nbsp;', 'Neu &lt;Alt&gt; &amp; "Zitat"'));
  assert.equal(parseDatabase(text).entries.find(e => e.type === 'Vorteil').text, 'Neu <Alt> & "Zitat"');
});

test('verweigert mehrdeutige Zuordnungen, Skripte und neue Attribute', () => {
  const duplicate = sample.replace('</Datenbank>', '<Vorteil name="Einkommen I">Zwei</Vorteil></Datenbank>');
  assert.throws(() => updateEntry(duplicate, {type:'Vorteil', name:'Einkommen I', field:'text', value:'x'}), /nicht eindeutig/);
  assert.throws(() => updateEntry(sample, {type:'Vorteil', name:'Einkommen I', field:'script', value:'x'}), /Skripte/);
  assert.throws(() => updateEntry(sample, {type:'Vorteil', name:'Einkommen I', field:'unbekannt', value:'x'}), /existiert nicht/);
});

test('rejects external entities, malformed XML and destructive nested edits', () => {
  assert.throws(() => parseDatabase('<!DOCTYPE Datenbank SYSTEM "file:///x"><Datenbank/>'), /Entities/);
  assert.throws(() => parseDatabase('<Datenbank><Vorteil name="a">&unbekannt;</Vorteil></Datenbank>'), /Entity/);
  assert.throws(() => parseDatabase('<Datenbank><Vorteil name="a"></Datenbank>'), /Endtag/);
  assert.throws(() => updateEntry('<Datenbank><Vorteil name="a"><!-- keep -->x</Vorteil></Datenbank>', {type:'Vorteil', name:'a', field:'text', value:'x'}), /nicht sicher/);
});
