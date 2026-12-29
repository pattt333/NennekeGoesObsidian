## Why

Voraussetzungen und Kosten einzelner Vorteile stehen häufig in mehreren Tabellenzeilen. Dadurch wirkt die Zuordnung unklar und im PDF können zusammengehörige Angaben getrennt werden.

## What Changes

- Vorteils- und Stiltabellen im Vault erhalten eine Zeile pro Vorteil beziehungsweise Stufe, mit allen zugehörigen Voraussetzungen und Kosten in der linken Zelle.
- PDF- und XML-Verarbeitung unterstützen Zeilenumbrüche innerhalb der Zellen; Regeltext, Werte, Links und Tabellenüberschriften bleiben erhalten.
- Ähnliche Tabellen im Vorteils- und Übernatürlich-Kapitel werden geprüft; uneindeutige Sonderfälle werden nicht mechanisch umgedeutet.

## Capabilities

### New Capabilities

- `advantage-table-rows`: Zusammengehörige Voraussetzungen und Vorteilsregeln in einer Tabellenzeile für Vault, PDF und XML-Abgleich.

### Modified Capabilities

Keine.

## Impact

Betroffen sind Markdown-Tabellen unter `vault/rules/07_vorteile` und `vault/rules/09_Super_Skill/Super_Vorteile`, PDF-Filter, XML-Kandidatenerkennung sowie deren Tests. Navigation und Pfade bleiben gleich; keine Regelwerte werden geändert.

## Validation Impact

Gezielte Inhaltsvergleiche vor und nach Umstellung, `npm run validate:links`, PDF-Filtertests, `npm run xml:test` und ein GitHub-PDF-Testbuild prüfen Darstellung und Kompatibilität. Nutzer übernimmt die Sichtprüfung; vollständiger Build über GitHub Actions.
