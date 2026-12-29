## ADDED Requirements

### Requirement: Designprinzipien als eigener PDF-Abschnitt
Der PDF-Build SHALL markierte Designprinzipien mit vollständigem Text am jeweiligen Kapitelanfang optisch hervorheben und ohne Kapitel- oder Unterkapitelnummern darstellen. Lange Abschnitte SHALL über Seiten umbrechen können.

#### Scenario: Kapitel mit mehreren Designthemen
- **WHEN** ein Kapitel mehrere Design-Zwischenüberschriften enthält
- **THEN** erscheinen diese als unnummerierte Bestandteile des Designabschnitts und nicht als reguläre Regelkapitel
- **AND** unmittelbar nach dem markierten Bereich folgender Regeltext bleibt außerhalb des Designabschnitts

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
