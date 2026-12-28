## Why

Navigationslisten für den Vault werden als lose Aufzählungen im PDF ausgegeben und können über Seiten umbrechen.

## What Changes

- Eindeutig markierte Vault-Navigationsbereiche beim PDF-Build ausblenden, in Obsidian und Docsify aber erhalten.
- Reine Kapitel-Navigation in allen eingebundenen Regelnotizen markieren, wenn die verlinkten Abschnitte im Buch enthalten sind; den Schreibstandard dokumentieren.

## Capabilities

### New Capabilities

- `vault-only-navigation`: Markierte Vault-Navigation bleibt lesbar, erscheint aber nicht im PDF.

### Modified Capabilities

Keine.

## Impact

PDF-Preprocessing, Waffen-/Kampfnavigation im Vault und Autorendokumentation; keine Regeländerungen.

## Validation Impact

Repräsentative PDF-Preprocessing-Fälle, Linkprüfung, Regelbuchtests und OpenSpec-Validierung; vollständiger PDF-Build nach Merge auf main.
