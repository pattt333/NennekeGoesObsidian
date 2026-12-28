## Why

Im PDF unterbrechen Regelverweise den Lesefluss: Für Waffeneigenschaften, Vorteile und Manöver muss man zum Regeltext springen. Ein Tooltip soll den zugehörigen Text möglichst vollständig direkt am Verweis zugänglich machen und trotzdem den Sprung zum Original erlauben.

## What Changes

- Die PDF-Erstellung wird um automatisch aus den vorhandenen Markdown-Regeln abgeleitete Tooltips für eindeutig zuordenbare Einzelregeln erweitert. Verweise auf große Kapitel und reine Navigation erhalten keine Regeltext-Tooltips.
- Waffeneigenschaften in den aus Google Sheets erzeugten Waffentabellen werden anhand eindeutiger Namen den vorhandenen Definitionen zugeordnet; Google Sheets bleibt Quelle der Tabellen und Markdown Quelle der Regeltexte.
- Uneindeutige, fehlende oder technisch nicht vollständig darstellbare Ziele werden nachvollziehbar gemeldet; bestehende Verweise bleiben benutzbar. Ein kleiner Prototyp klärt zunächst Anzeige und Bedienbarkeit in PDF-Programmen.
- Die Dokumentation beschreibt die Pflege eindeutiger Regelziele und die Grenzen der Anzeige, insbesondere auf Mobilgeräten. Es werden keine Regelmechaniken geändert.

## Capabilities

### New Capabilities

- `pdf-rule-tooltips`: Vollständige, automatisch aktualisierte Regeltexte als PDF-Tooltips für eindeutig identifizierte Einzelregeln mit nutzbarem Verweis und Diagnose bei nicht auflösbaren Fällen.

### Modified Capabilities

Keine.

## Impact

Betroffen sind die PDF-Build-Skripte und gegebenenfalls deren Abhängigkeiten und GitHub-Actions-Einrichtung, die erzeugten Waffentabellen sowie bei Bedarf stabile Anker in `vault/rules/` und die Autoren- und Build-Dokumentation. Bestehende Obsidian- und Docsify-Navigation bleibt erhalten; externe Links und Kapitelverweise werden nicht umgedeutet.

## Validation Impact

Gezielte Tests prüfen Zuordnung, vollständige Texte, unveränderte Verweise, Tabellen und Fehlerfälle. Ein kleines Beispiel-PDF wird in verfügbaren PDF-Viewern geprüft; Unterstützung für Hover und Touch wird dokumentiert. Bei Linkänderungen läuft `npm run validate:links`, bei neuen oder verschobenen Vault-Dateien zusätzlich `npm run validate:orphans`. Der vollständige PDF-Build erfolgt wie vereinbart nach dem Merge auf main.
