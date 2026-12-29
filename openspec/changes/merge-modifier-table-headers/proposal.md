## Why

Mehrere Regel- und Modifikatortabellen verwenden getrennte leere Zellen, obwohl ihre Überschriften zusammengehörige Spalten bezeichnen. Dadurch ist die Zuordnung in Obsidian und im PDF unübersichtlich.

## What Changes

- Eindeutig gruppierte Tabellen werden in HTML-Tabellen mit verbundenen Überschriften- und gegebenenfalls Inhaltszellen überführt.
- Werte, Regeltexte und Links bleiben erhalten. Nicht eindeutig interpretierbare Tabellen werden nicht eigenmächtig geändert und gesondert benannt.
- Bereits vorhandene lokale Nutzeränderungen bleiben erhalten und werden nicht pauschal in den Commit aufgenommen.

## Capabilities

### New Capabilities

- `grouped-rule-tables`: Semantisch zusammengehörige Zellen in Regeltabellen für Obsidian und PDF darstellen.

### Modified Capabilities

Keine.

## Impact

Betroffen sind Modifikator- und vergleichbare Tabellen in den Kampf-, Rast- und übernatürlichen Regelnotizen unter `vault/rules/`. HTML-Links ersetzen vorhandene Markdown-Links innerhalb der HTML-Tabellen; Dateipfade und Navigation bleiben gleich.

## Validation Impact

Tabelleninhalte und Linkziele vor/nach der Umstellung vergleichen, `npm run validate:links`, PDF-Regeltests und OpenSpec-Validierung durchführen. Ein lokaler PDF-Build mit den bestehenden Nutzeränderungen ermöglicht die Sichtprüfung; keine neuen Dateien im Vault.
