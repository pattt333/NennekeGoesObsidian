const test = require('node:test');
const assert = require('node:assert/strict');
const { comments } = require('./weapon-sheet-review');
test('Alle ausgelassenen Zeilen erscheinen in begrenzten Kommentaren', () => {
  const rows = Array.from({ length: 3000 }, (_, row) => ({ row, name: 'Waffe', reason: 'Wert fehlt' }));
  const pages = comments(rows);
  assert.ok(pages.length > 1 && pages.every(page => page.length <= 60000));
  assert.deepEqual([...pages.join('').matchAll(/Zeile (\d+) –/g)].map(m => Number(m[1])), rows.map(r => r.row));
  assert.deepEqual(comments([]), []);
});
const { review } = require('./weapon-sheet-review');
function simulate(skipped, previous, open = '') {
  let data = { skipped };
  const writes = [];
  const files = {
    readFileSync: () => JSON.stringify(data),
    writeFileSync: (_, json) => { data = JSON.parse(json); }
  };
  review((cmd, ...args) => {
    if (args[0] === 'ls-files') return 'report';
    if (args[0] === 'show') return JSON.stringify(previous);
    if (args[0] === 'status' || args[0] === 'diff') return JSON.stringify(data) === JSON.stringify(previous) ? '' : 'report';
    if (args[0] === 'rev-parse') return 'new-base';
    if (args[1] === 'list') return open;
    writes.push(args[0] === 'pr' ? args[1] : args[0]);
    return 'mock';
  }, files);
  return { data, writes };
}
test('Unveränderte Tabellen ohne Hinweise erzeugen keinen PR', () => {
  assert.deepEqual(simulate([], { skipped: [] }).writes, []);
});
test('Hinweise erzeugen einmalig einen PR und behalten die Basis nach dem Merge', () => {
  const skipped = [{ row: 3, name: 'Dolch', reason: 'Wert fehlt' }];
  const first = simulate(skipped, { skipped });
  assert.ok(first.writes.includes('create') && first.writes.includes('comment'));
  assert.deepEqual(simulate(skipped, { skipped }, 'bot/waffen-1-1').writes, []);
  const next = simulate(skipped, first.data);
  assert.deepEqual(next.writes, []);
  assert.deepEqual(next.data, first.data);
  assert.ok(simulate([], first.data).writes.includes('create'));
});
