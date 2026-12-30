## ADDED Requirements

### Requirement: Gruppierte Regeltabellen
Eindeutig zusammengehörige Spalten- und Zeilenüberschriften in Regeltabellen SHALL als verbundene HTML-Zellen dargestellt werden. Regeltexte, Werte und Linkziele SHALL erhalten bleiben.

#### Scenario: Modifikatoren im Nahkampf
- **WHEN** die Modifikatortabelle dargestellt wird
- **THEN** überspannt ihr Titel vier Spalten und die Überschriften Position, Kämpfer, Untergrund und Sicht jeweils ihre zwei zugehörigen Spalten
- **AND** alle Modifikatorwerte und der Verweis auf Glückstreffer bleiben erhalten

#### Scenario: Unklare Gruppierung
- **WHEN** sich eine Gruppierung nicht eindeutig aus den vorhandenen Regeln bestimmen lässt
- **THEN** wird die Tabelle nicht eigenmächtig umstrukturiert und der Fall wird zur Entscheidung gemeldet

### Requirement: Darstellung im PDF und Vault
Die Tabellen SHALL vom vorhandenen PDF-Build als Tabellen mit verbundenen Zellen dargestellt werden und in Obsidian lesbar bleiben.

#### Scenario: PDF-Build
- **WHEN** eine umgestellte Tabelle im Regelbuch-PDF erscheint
- **THEN** werden Zellspannen und Tabellenraster dargestellt und Links erhalten
