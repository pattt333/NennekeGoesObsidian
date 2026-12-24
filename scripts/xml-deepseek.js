'use strict';

const DEFAULT_MODEL = 'deepseek-v4-flash';
const PROMPT_VERSION = 1;

function validateResponse(content, input) {
  let parsed;
  try { parsed = JSON.parse(content); } catch { throw new Error('DeepSeek lieferte kein gültiges JSON.'); }
  if (!parsed || !Array.isArray(parsed.results) || parsed.results.length !== input.length) {
    throw new Error('DeepSeek lieferte eine unvollständige Ergebnisliste.');
  }
  const expected = new Set(input.map(item => item.id));
  const seen = new Set();
  for (const result of parsed.results) {
    if (!result || !expected.has(result.id) || seen.has(result.id) ||
        !['same', 'change', 'uncertain'].includes(result.status) ||
        typeof result.reason !== 'string' || !result.reason.trim() ||
        (result.status === 'change' && (typeof result.proposedText !== 'string' || !result.proposedText.trim()))) {
      throw new Error('DeepSeek lieferte ein ungültiges oder nicht zuordenbares Ergebnis.');
    }
    seen.add(result.id);
  }
  return parsed.results;
}

async function reviewRules(input, options = {}) {
  if (!Array.isArray(input) || !input.length) return [];
  const key = options.apiKey || process.env.DEEPSEEK_API_KEY;
  if (!key) throw new Error('DEEPSEEK_API_KEY ist nicht eingerichtet.');
  const fetcher = options.fetch || globalThis.fetch;
  if (!fetcher) throw new Error('Die Node-Version unterstützt keine API-Anfragen.');
  const system = 'Vergleiche Nenneke-Regeln mit Sephrasto-XML. JSON-Antwort: {"results":[{"id":"...","status":"same|change|uncertain","reason":"...","proposedText":"..."}]}. Jeder Eintrag genau einmal. Vergleiche nur den Beschreibungstext. Gib change nur bei eindeutig aus der Quelle ableitbarer Regelabweichung aus; erhalte alle zutreffenden Informationen des XML-Textes, erfinde nichts. Bei unklarer Zuordnung, gruppierten Stufen, widersprüchlichen Texten, fehlendem Kontext oder nicht sicher möglicher Übernahme: uncertain. proposedText ist bei change der vollständige Ersatztext, sonst leer. Keine Skripte oder Attribute ändern.';
  const response = await fetcher('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: options.model || process.env.DEEPSEEK_MODEL || DEFAULT_MODEL,
      response_format: { type: 'json_object' }, temperature: 0,
      messages: [{ role: 'system', content: system }, { role: 'user', content: JSON.stringify(input) }] }),
    signal: AbortSignal.timeout(options.timeoutMs || 120000)
  });
  if (!response.ok) throw new Error(`DeepSeek-Anfrage fehlgeschlagen (HTTP ${response.status}).`);
  const body = await response.json();
  const choice = body && body.choices && body.choices[0];
  if (!choice || choice.finish_reason === 'length' || typeof choice.message?.content !== 'string') {
    throw new Error('DeepSeek-Antwort ist leer oder abgeschnitten.');
  }
  return validateResponse(choice.message.content, input);
}

module.exports = { reviewRules, validateResponse, DEFAULT_MODEL, PROMPT_VERSION };
