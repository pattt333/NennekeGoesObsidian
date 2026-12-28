'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { validateResponse, reviewRules } = require('./xml-deepseek');
const { identify, weaponChanges, reviewCacheKey, suggestMatches } = require('./xml-sync');
const { addStableAnchors } = require('./xml-anchor-inventory');

test('typgleiche Namen bleiben getrennt und Mehrdeutigkeit bleibt offen', () => {
  const entries = [{type:'Vorteil', name:'Ausweichen'}, {type:'Regel', name:'Ausweichen'}, {type:'Waffe', name:'X'}];
  const rules = [{type:'Vorteil', name:'Ausweichen', sourceId:'a'}, {type:'Regel', name:'Ausweichen', sourceId:'b'},
    {type:'Waffe', name:'X', sourceId:'c'}, {type:'Waffe', name:'X', sourceId:'d'}];
  const found = identify(entries, rules, {overrides:[]});
  assert.equal(found.matched.length, 2);
  assert.equal(found.ambiguous.length, 1);
  assert.equal(found.matched.find(x => x.entry.type === 'Regel').source.sourceId, 'b');
});

test('Umbenennung und gruppierte Stufen bleiben getrennt sichtbar', () => {
  const entries = [{type:'Vorteil', name:'Alter Name'}, {type:'Vorteil', name:'Stufe I'}, {type:'Vorteil', name:'Stufe II'}];
  const rules = [{type:'Vorteil', name:'Neuer Name', sourceId:'a'}, {type:'Vorteil', name:'Stufe I', sourceId:'b'}, {type:'Vorteil', name:'Stufe II', sourceId:'b'}];
  const found = identify(entries, rules, {overrides:[]});
  assert.deepEqual(found.missing.map(x => x.name), ['Alter Name']);
  assert.deepEqual(found.sourceOnly.map(x => x.name), ['Neuer Name']);
  assert.deepEqual(found.matched.map(x => x.entry.name), ['Stufe I', 'Stufe II']);
});

test('ähnliche Namen sind nur eindeutige typspezifische Hinweise und keine Zuordnung', () => {
  const entries = [{type:'Vorteil', name:'Scharfsinig'}, {type:'Regel', name:'Scharfsinig'}];
  const rules = [{type:'Vorteil', name:'Scharfsinnig'}, {type:'Vorteil', name:'Scharfsining'}];
  assert.equal(suggestMatches(entries, rules).length, 0);
  const hints = suggestMatches(entries, rules.slice(0, 1));
  assert.equal(hints.length, 1);
  assert.equal(hints[0].source.name, 'Scharfsinnig');
  assert.equal(hints[0].entry.type, 'Vorteil');
});

test('bestehender eindeutiger Abschnittsanker meldet Umbenennung statt den XML-Namen zu ändern', () => {
  const entries = [{type:'Vorteil', name:'Alter Name'}];
  const mapping = {stableAnchors:[{type:'Vorteil', name:'Alter Name', sourceId:'rule.test', section:'abschnitt'}]};
  const renamed = identify(entries, [{type:'Vorteil', name:'Neuer Name', sourceId:'rule.test', section:'abschnitt'}], mapping);
  assert.equal(renamed.matched.length, 0);
  assert.equal(renamed.renamed[0].source.name, 'Neuer Name');
  assert.equal(renamed.missing.length, 0);
  const ambiguous = identify(entries, [{type:'Vorteil', name:'Neuer Name', sourceId:'rule.test', section:'abschnitt'}, {type:'Vorteil', name:'Weitere Regel', sourceId:'rule.test', section:'abschnitt'}], mapping);
  assert.equal(ambiguous.ambiguous.length, 1);
});

test('Abschnittsanker werden nur für eindeutig identische Namen ergänzt und nicht überschrieben', () => {
  const entries = [{type:'Regel', name:'Binden'}, {type:'Regel', name:'BindEn'}, {type:'Vorteil', name:'Glück'}];
  const rules = [{type:'Regel', name:'Binden', sourceId:'rule.a', section:'a'}, {type:'Vorteil', name:'Glück', sourceId:'rule.b', section:'b'}];
  const mapping = {stableAnchors:[{type:'Vorteil', name:'Glück', sourceId:'rule.old', section:'old'}]};
  const result = addStableAnchors(mapping, entries, rules);
  assert.deepEqual(result.stableAnchors, [mapping.stableAnchors[0], {type:'Regel', name:'Binden', sourceId:'rule.a', section:'a'}]);
});

test('nur ausdrücklich begründete Ausnahmen werden als ausgeschlossen statt ungeklärt geführt', () => {
  const entries = [{type:'Vorteil', name:'XML-only'}];
  const rules = [{type:'Talent', name:'Regel-only', sourceId:'rule.test'}];
  const mapping = {overrides:[], excludedXml:[{type:'Vorteil', name:'XML-only', reason:'Nur Heldensoftware'}],
    excludedRules:[{type:'Talent', name:'Regel-only', sourceId:'rule.test', reason:'Nicht in der XML'}]};
  const found = identify(entries, rules, mapping);
  assert.equal(found.missing.length, 0);
  assert.equal(found.sourceOnly.length, 0);
  assert.equal(found.ignoredXml.length, 1);
  assert.equal(found.ignoredRules.length, 1);
  assert.throws(() => identify(entries, rules, {excludedXml:[{type:'Vorteil', name:'XML-only', reason:''}]}), /Begründung/);
});

test('Waffenwerte werden einzeln aus einer eindeutigen Tabellenzeile verglichen', () => {
  const changes = weaponChanges({fields:{tp:'2W6+1', rw:'1', wm:'0/0', haerte:'8'}},
    {type:'Waffe', fields:{würfel:'2', würfelSeiten:'6', plus:'1', rw:'1', wm:'-1', wmVt:'-1', härte:'8'}});
  assert.deepEqual(changes.map(x => [x.field, x.after]), [['wm', '0'], ['wmVt', '0']]);
});

test('einzelner WM wird nur bei Fernkampfwaffen als Angriffsmodifikator ausgewertet', () => {
  const source = {fields:{tp:'1W6', rw:'4', wm:'-4', haerte:'8'}};
  const fields = {würfel:'1', würfelSeiten:'6', plus:'0', rw:'4', wm:'-6', härte:'8'};
  assert.deepEqual(weaponChanges(source, {type:'Waffe', fields:{...fields, fk:'1'}}).map(x => x.field), ['wm']);
  assert.deepEqual(weaponChanges(source, {type:'Waffe', fields:{...fields, fk:'0'}}), []);
});

test('Textergebnisse sind für gleiche Inhalte wiederverwendbar, aber nicht für geänderte Regeln oder Modelle', () => {
  const source = {id:'0', type:'Vorteil', name:'Glück', rule:'Alt', xmlText:'Beschreibung'};
  const first = reviewCacheKey(source, 'model-a');
  assert.equal(first, reviewCacheKey({...source, id:'7'}, 'model-a'));
  assert.notEqual(first, reviewCacheKey({...source, rule:'Neu'}, 'model-a'));
  assert.notEqual(first, reviewCacheKey(source, 'model-b'));
});

test('unvollständige, doppelte und ungültige KI-Antworten werden nicht akzeptiert', () => {
  const input = [{id:'0'}, {id:'1'}];
  assert.throws(() => validateResponse('', input), /JSON/);
  assert.throws(() => validateResponse('{"results":[]}', input), /unvollständig/);
  assert.throws(() => validateResponse('{"results":[{"id":"0","status":"same","reason":"ja"},{"id":"0","status":"same","reason":"ja"}]}', input), /ungültig/);
});

test('API-Fehler, fehlende Schlüssel und abgeschnittene Antworten bleiben offen', async () => {
  const previous = process.env.DEEPSEEK_API_KEY;
  delete process.env.DEEPSEEK_API_KEY;
  try { await assert.rejects(() => reviewRules([{id:'0'}]), /DEEPSEEK_API_KEY/); }
  finally { if (previous !== undefined) process.env.DEEPSEEK_API_KEY = previous; }
  await assert.rejects(() => reviewRules([{id:'0'}], {apiKey:'test', fetch:async () => ({ok:false, status:401})}), /401/);
  await assert.rejects(() => reviewRules([{id:'0'}], {apiKey:'test', fetch:async () => ({ok:true, json:async () => ({choices:[{finish_reason:'length', message:{content:'{}'}}]})})}), /abgeschnitten/);
});

test('gültige KI-Antworten werden anhand der angefragten Identität ausgewertet', async () => {
  let request;
  const result = await reviewRules([{id:'0', rule:'Regeltext', xmlText:'Alter Text'}], {
    apiKey:'test', fetch:async (url, options) => {
      request = {url, options};
      return {ok:true, json:async () => ({choices:[{finish_reason:'stop', message:{content:JSON.stringify({results:[{id:'0', status:'change', reason:'Regeltext geändert', proposedText:'Neuer Text'}]})}}]})};
    }
  });
  assert.equal(result[0].proposedText, 'Neuer Text');
  assert.equal(request.url, 'https://api.deepseek.com/chat/completions');
  assert.equal(JSON.parse(request.options.body).response_format.type, 'json_object');
});

test('Abgleich mit simulierter KI erzeugt begrenzte XML-Vorschläge und behält übrige Daten', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nenneke-xml-test-'));
  const put = (file, content) => { const p = path.join(dir, file); fs.mkdirSync(path.dirname(p), {recursive:true}); fs.writeFileSync(p, content); };
  try {
    for (const file of ['xml-sync.js', 'xml-database.js', 'xml-deepseek.js', 'xml-rule-map.cjs', 'xml-sheet-weapons.js', 'xml-weapon-build.js', 'xml-weapon-values.js', 'xml-weapon-replace.js'])
      put(`scripts/${file}`, fs.readFileSync(path.join(__dirname, file), 'utf8'));
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xsl:stylesheet [<!ENTITY nbsp "&#160;">]>\n<Datenbank>\n<Einstellung name="Skript">print(&quot;unverändert&quot;)</Einstellung>\n<Vorteil name="Glück" kosten="10">Alt</Vorteil>\n</Datenbank>\n`;
    put('integration/heldensoftware/nenneke_regeln.xml', xml);
    put('integration/heldensoftware/rule-mapping.json', JSON.stringify({overrides:[]}));
    put('vault/rules/07_vorteile/allgemeine_vorteile/Glueck.md', '---\nid: rule.glueck\n---\n\n### Glück\n\n**Regel:** Neuer Text.\n');
    put('mock-fetch.cjs', `globalThis.fetch = async (_url, req) => { if (process.env.FETCH_SHOULD_FAIL === '1') throw new Error('Cache nicht verwendet'); const input = JSON.parse(JSON.parse(req.body).messages[1].content); return {ok:true, json:async () => ({choices:[{finish_reason:'stop',message:{content:JSON.stringify({results:input.map(item => ({id:item.id,status:'change',reason:'Regeltext geändert',proposedText:'Neuer Text.'}))})}}]})}; };`);
    const args = ['-r', path.join(dir, 'mock-fetch.cjs'), path.join(dir, 'scripts/xml-sync.js')];
    const env = {...process.env, DEEPSEEK_API_KEY:'test', XML_SYNC_DRY_RUN:'1', XML_SYNC_LIMIT:'0', XML_SYNC_REFRESH:'0', FETCH_SHOULD_FAIL:'0'};
    const first = spawnSync(process.execPath, args, {encoding:'utf8', env});
    assert.equal(first.status, 0, first.stderr);
    assert.equal(fs.readFileSync(path.join(dir, 'integration/heldensoftware/nenneke_regeln.xml'), 'utf8'), xml);
    const result = spawnSync(process.execPath, args, {encoding:'utf8', env:{...env, XML_SYNC_DRY_RUN:'0', FETCH_SHOULD_FAIL:'1'}});
    assert.equal(result.status, 0, result.stderr);
    const changed = fs.readFileSync(path.join(dir, 'integration/heldensoftware/nenneke_regeln.xml'), 'utf8');
    assert.equal(changed, xml.replace('>Alt</Vorteil>', '>Neuer Text.</Vorteil>'));
    const report = fs.readFileSync(path.join(dir, 'build/xml-sync/report.md'), 'utf8');
    assert.match(report, /Regeltext geändert/);
    assert.doesNotMatch(report, /Keine automatisiert erkannten Abweichungen\.[\s\S]*Festgestellte Feldabweichungen/);
  } finally { fs.rmSync(dir, {recursive:true, force:true}); }
});

test('Sheet-Waffen werden ohne KI abgeglichen und bei fehlendem Snapshot erhalten', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nenneke-sheet-xml-test-'));
  const put = (file, content) => { const p = path.join(dir, file); fs.mkdirSync(path.dirname(p), {recursive:true}); fs.writeFileSync(p, content); };
  try {
    for (const file of ['xml-sync.js', 'xml-database.js', 'xml-deepseek.js', 'xml-rule-map.cjs', 'xml-sheet-weapons.js', 'xml-weapon-build.js', 'xml-weapon-values.js', 'xml-weapon-replace.js'])
      put(`scripts/${file}`, fs.readFileSync(path.join(__dirname, file), 'utf8'));
    const xml = '<Datenbank>\n<Waffe name="Bogen &amp; Pfeil" talent="Bögen" würfel="1" würfelSeiten="6" plus="0" rw="2" wm="0" wmVt="0" härte="8" fk="1">Alt</Waffe>\n<Waffe name="Faust" talent="Unbewaffnet" würfel="1" würfelSeiten="6" plus="0" rw="0" wm="0" wmVt="0" härte="5" fk="0">Alt</Waffe>\n<Einstellung name="Skript">unverändert</Einstellung>\n</Datenbank>';
    const xmlFile = 'integration/heldensoftware/nenneke_regeln.xml';
    put(xmlFile, xml);
    put('vault/rules/.keep', '');
    put('integration/heldensoftware/rule-mapping.json', '{}');
    put('mock-fetch.cjs', `globalThis.fetch = async () => { throw new Error('Unerwartete KI-Anfrage'); };`);
    const args = ['-r', path.join(dir, 'mock-fetch.cjs'), path.join(dir, 'scripts/xml-sync.js')];
    const env = {...process.env, DEEPSEEK_API_KEY:'test', XML_SYNC_DRY_RUN:'0', XML_SYNC_LIMIT:'0'};
    const run = () => spawnSync(process.execPath, args, {encoding:'utf8', env});
    const readXml = () => fs.readFileSync(path.join(dir, xmlFile), 'utf8');
    const readReport = () => fs.readFileSync(path.join(dir, 'build/xml-sync/report.md'), 'utf8');
    assert.equal(run().status, 2);
    assert.equal(readXml(), xml);
    assert.match(readReport(), /Waffen-Snapshot nicht verfügbar oder ungültig/);
    const profile = {row:3, name:'Bogen & Pfeil', talent:'Bögen', skill:'Schusswaffen', k:'10', tp:'2W6+3', rw:'4', lz:'', wm:'-2', haerte:'9', eigenschaften:'A & B; <selten>'};
    const fist = {...profile, row:4, name:'Neue Faust', talent:'Handgemengewaffen', skill:'Handgemenge', tp:'', rw:'0', wm:'0/0', haerte:'5', eigenschaften:''};
    put('integration/weapon-sheet/weapons.json', JSON.stringify({version:1, weapons:[profile, fist], skipped:[]}));
    const result = run();
    assert.equal(result.status, 0, result.stderr + readReport());
    const changed = readXml();
    assert.match(changed, /würfel="2"[^>]*plus="3"[^>]*rw="4"[^>]*wm="-2"/);
    assert.match(changed, />A &amp; B, &lt;selten&gt;<\/Waffe>/);
    assert.match(changed, /<Waffe[^>]*name="Neue Faust"[^>]*würfel="0"[^>]*><\/Waffe>/);
    assert.doesNotMatch(changed, /name="Faust"/);
    assert.match(changed, /<Einstellung name="Skript">unverändert<\/Einstellung>/);
    assert.doesNotMatch(readReport(), /Unerwartete KI-Anfrage/);
  } finally { fs.rmSync(dir, {recursive:true, force:true}); }
});
