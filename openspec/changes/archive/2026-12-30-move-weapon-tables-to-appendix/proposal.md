## Why

Die langen Waffentabellen unterbrechen den Lesefluss des Kampfkapitels. Als eigener PDF-Anhang bleiben sie zum Nachschlagen verfügbar, während die Waffenregeln im Kapitel stehen.

## What Changes

- Die aus Google Sheets generierten Waffentabellen werden im PDF einmalig in einem eigenen Anhang nach den regulären Kapiteln eingebunden.
- Waffeneigenschaften und andere Regeln bleiben im Kampfkapitel; der Verweis auf die Tabellen führt in Obsidian weiterhin zur generierten Datei und im PDF zum Anhang.
- Die Buchstruktur und Autorenhinweise werden entsprechend angepasst; Waffenwerte und Sheet-Synchronisierung bleiben unverändert.

## Capabilities

### New Capabilities

- `weapon-table-appendix`: Einmaliger PDF-Anhang für die generierten Waffentabellen mit funktionierendem Verweis.

### Modified Capabilities

Keine.

## Impact

Betroffen sind `vault/book/`, die Waffenregelnotiz, PDF-Linkverarbeitung und die Buchdokumentation. Die generierte Tabellendatei und deren Sheet-Quelle bleiben bestehen.

## Validation Impact

Link- und Orphan-Prüfung, gezielte Buchstruktur-/PDF-Linktests, OpenSpec-Validierung und repräsentativer PDF-Build; Sichtprüfung des PDF-Anhangs. Keine End-to-End-Tests.
