const { execFileSync } = require('node:child_process');
const report = 'integration/weapon-sheet/sync-report.json';
const table = 'vault/rules/06_kampf/waffen/Waffen_nach_Talent.md';
const snapshot = 'integration/weapon-sheet/weapons.json';
function comments(skipped) {
  const title = '### Ausgelassene Waffen\n\n';
  const pages = [];
  let page = title;
  for (const { row, name, reason } of skipped) {
    const line = '- Zeile ' + row + ' – ' + name + ' – ' + reason + '\n';
    if (page.length + line.length > 60000 && page !== title) {
      pages.push(page);
      page = title;
    }
    page += line;
    while (page.length > 60000) {
      pages.push(page.slice(0, 60000));
      page = title + page.slice(60000);
    }
  }
  if (page !== title) pages.push(page);
  return pages;
}
function review(run = (cmd, ...args) => execFileSync(cmd, args, { encoding: 'utf8' }).trim(), files = require('node:fs')) {
  const git = (...args) => run('git', ...args);
  const gh = (...args) => run('gh', ...args);
  const data = JSON.parse(files.readFileSync(report, 'utf8'));
  const { skipped } = data;
  const previous = git('ls-files', '--', report) ? JSON.parse(git('show', 'HEAD:' + report)) : null;
  if (previous?.reviewBase && skipped.length) {
    data.reviewBase = previous.reviewBase;
    files.writeFileSync(report, JSON.stringify(data, null, 2) + '\n');
  }
  if (!git('status', '--porcelain', '--', table, report, snapshot)) {
    if (!skipped.length || previous?.reviewBase) return;
    const existing = gh('pr', 'list', '--base', 'main', '--state', 'open', '--json', 'headRefName', '--jq', '.[].headRefName');
    if (existing.split('\n').some(name => name.startsWith('bot/waffen-'))) return;
    data.reviewBase = git('rev-parse', 'HEAD');
    files.writeFileSync(report, JSON.stringify(data, null, 2) + '\n');
  }
  git('add', '--', table, report, snapshot);
  if (!git('diff', '--cached', '--name-only')) return;
  const branch = 'bot/waffen-' + process.env.GITHUB_RUN_ID + '-' + process.env.GITHUB_RUN_ATTEMPT;
  git('config', 'user.name', 'github-actions[bot]');
  git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
  git('switch', '-c', branch);
  git('commit', '-m', 'docs: sync weapon tables from Google Sheets');
  git('push', 'origin', branch);
  const pr = gh('pr', 'create', '--base', 'main', '--head', branch, '--title', 'Waffentabellen prüfen', '--body', 'Gegenstände A–I. Bitte Tabellen und Prüfbericht vergleichen.');
  for (const body of comments(skipped)) gh('pr', 'comment', pr, '--body', body);
}
module.exports = { comments, review };
if (require.main === module) review();

