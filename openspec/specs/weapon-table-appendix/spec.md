## Purpose

Generierte Waffentabellen im PDF als eigenen Anhang zum Nachschlagen bereitstellen.

## Requirements

### Requirement: Waffentabellen als eigener PDF-Anhang
Der PDF-Build SHALL die generierten Waffentabellen einmalig nach den regulären Kapiteln als eigenen, auf einer neuen Seite beginnenden Anhang darstellen. Die Waffenregeln SHALL im Kampfkapitel bleiben.

#### Scenario: Regelbuch lesen
- **WHEN** das PDF erzeugt wird
- **THEN** stehen die Waffeneigenschaften im Kampfkapitel und die Waffentabellen im Anhang
- **AND** werden die Tabellen nicht zusätzlich im Kampfkapitel eingebunden

### Requirement: Tabellenverweise bleiben nutzbar
Der Verweis aus der Waffenregelnotiz SHALL in Obsidian auf die generierte Datei und im PDF auf die Waffentabellen im Anhang zeigen.

#### Scenario: Verweis im PDF
- **WHEN** ein Leser im PDF den Waffentabellenverweis auswählt
- **THEN** führt der interne Link zum Tabellenabschnitt im Anhang
