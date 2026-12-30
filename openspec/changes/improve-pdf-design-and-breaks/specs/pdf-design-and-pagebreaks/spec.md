## ADDED Requirements

### Requirement: Designprinzipien als eigener PDF-Anhang
Der PDF-Build SHALL markierte kapitelbezogene Designprinzipien mit vollständigem Text in einem eigenen Anhang nach den Regeln sammeln und nach Herkunftskapitel gliedern. Die ursprünglichen Vault-Dateien SHALL ihre Designprinzipien behalten.

#### Scenario: Kapitel mit mehreren Designthemen
- **WHEN** ein Kapitel mehrere Design-Zwischenüberschriften enthält
- **THEN** erscheinen diese im Anhang unter dem zugehörigen Kapitel und nicht am Anfang des Regelkapitels
- **AND** unmittelbar nach dem markierten Bereich folgender Regeltext bleibt im Regelkapitel

### Requirement: Lesbare Seitenumbrüche
Der PDF-Build SHALL Tabellen über Seiten umbrechen lassen und kurze zusammengehörige Tabellenzeilen und Überschriften mit ihrem Inhalt möglichst zusammenhalten. Überlange Inhalte SHALL weiterhin vollständig darstellbar sein.

#### Scenario: Kurzer Vorteil am Seitenende
- **WHEN** eine Vorteilstabellenzeile nicht mehr vollständig auf die laufende Seite passt, aber auf die nächste passt
- **THEN** erscheint sie möglichst vollständig auf der nächsten Seite

#### Scenario: Lange Tabelle
- **WHEN** eine Tabelle länger als eine Seite ist
- **THEN** wird sie lesbar auf Folgeseiten fortgesetzt und der Tabellenkopf wiederholt

### Requirement: Test-PDF als GitHub-Artefakt
Eine manuell gestartete GitHub Action SHALL das PDF vom ausgewählten Branch als Artefakt erzeugen, ohne bei diesem Test einen Release oder Nextcloud-Upload auszulösen.

#### Scenario: Manuelle Branch-Vorschau
- **WHEN** der PDF-Workflow manuell für den Testbranch gestartet wird
- **THEN** ist nach erfolgreichem Build ein herunterladbares PDF-Artefakt verfügbar

### Requirement: Manueller PDF-Seitenumbruch
Der PDF-Build SHALL den alleinstehenden Markdown-Kommentar `<!-- pdf-pagebreak -->` außerhalb von Codeblöcken und ausgeblendeten Bereichen in einen festen Seitenumbruch umwandeln. Der Kommentar SHALL in der Obsidian-Leseansicht unsichtbar bleiben.

#### Scenario: Umbruch zwischen Absätzen
- **WHEN** eine Regelnotiz den Kommentar zwischen zwei Textabschnitten enthält
- **THEN** beginnt der folgende Text im PDF auf einer neuen Seite

#### Scenario: Beispiel innerhalb eines Codeblocks
- **WHEN** der Kommentar als Beispiel innerhalb eines Codeblocks steht
- **THEN** wird daraus kein Seitenumbruch erzeugt

#### Scenario: Umbruch zwischen Kapiteleinbindungen
- **WHEN** eine Buchstrukturdatei unter `vault/book/chapters/` den Kommentar zwischen zwei Einbindungen enthält
- **THEN** beginnt die nächste eingebundene Notiz im PDF auf einer neuen Seite
