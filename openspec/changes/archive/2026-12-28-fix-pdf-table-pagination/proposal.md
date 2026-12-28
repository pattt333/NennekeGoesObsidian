## Why

Waffentabellen laufen im PDF über das Seitenende und ihre Texte überlagern sich. Gleich breite Spalten und große Seitenränder verschwenden Platz.

## What Changes

- Mehrseitige Tabellen automatisch umbrechen und Kopfzeilen wiederholen.
- A4-Ausgabe und genügend nutzbare Breite für Tabellen vorsehen; lange Textspalten gegenüber numerischen Spalten bevorzugen.
- Bestehendes Raster, Tabellenfarben und Markdown-Quellen erhalten.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `pdf-table-presentation`: Lesbare, umbrechende Tabellen mit geeigneter Seiten- und Spaltenbreite.

## Impact

Pandoc-/Typst-PDF-Build und zugehörige Filter; keine Änderung an Vault-Inhalten oder Navigation.

## Validation Impact

Repräsentative Tabellen einschließlich Wurfwaffen und Gesundheit in isolierter PDF-Ausgabe visuell prüfen; Skripttests und OpenSpec-Validierung ausführen. Das vorhandene Regelbuch-PDF nicht überschreiben.
