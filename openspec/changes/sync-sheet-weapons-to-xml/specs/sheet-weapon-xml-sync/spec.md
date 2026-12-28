## ADDED Requirements

### Requirement: Geprüfter Sheet-Stand für XML-Waffen

Der Sheet-Sync SHALL einen strukturierten, versionierten Stand der für Waffen benötigten Daten aus A–I zusammen mit den Markdown-Tabellen zur Prüfung vorlegen. Spalte BY SHALL für den XML-Abgleich nicht eingelesen oder übernommen werden.

#### Scenario: Nur Waffeneigenschaften ändern sich

- **WHEN** sich eine Eigenschaft in Spalte I ändert
- **THEN** zeigt der Sheet-Prüf-PR den geänderten freizugebenden Stand
- **AND** kann der nachfolgende XML-Abgleich die Änderung erkennen

#### Scenario: Beschreibung in BY ändert sich

- **WHEN** ausschließlich Spalte BY geändert wird
- **THEN** wird daraus keine Änderung des XML-Waffentextes erzeugt

### Requirement: Waffenwerte und Eigenschaften abgleichen

Der XML-Abgleich SHALL für eindeutig zugeordnete bestehende Waffen sicher übertragbare Sheet-Werte mit den entsprechenden XML-Feldern und die Eigenschaften aus I mit dem bestehenden Elementtext vergleichen und Änderungen im XML-Prüf-PR vorschlagen.

#### Scenario: Eigenschaften ändern sich

- **WHEN** die gültigen Waffeneigenschaften einer eindeutig zugeordneten Waffe von ihrem XML-Text abweichen
- **THEN** enthält der XML-Vorschlag den aktualisierten Eigenschaftentext und erhält andere XML-Daten

#### Scenario: Eigenschaftenzelle ist eindeutig leer

- **WHEN** eine eindeutig zugeordnete gültige Waffenzeile eine leere Eigenschaftenzelle besitzt
- **THEN** kann der Vorschlag die zuvor vorhandenen Eigenschaften entfernen

#### Scenario: Wert kann nicht übertragen werden

- **WHEN** ein Sheet-Wert nicht sicher in das zugehörige XML-Feld übersetzt werden kann
- **THEN** bleibt das Feld erhalten und der Grund erscheint im Prüfbericht

### Requirement: Sichere Zuordnung und Fehlerbehandlung

Der Abgleich SHALL Waffen anhand nachvollziehbarer Identität und gegebenenfalls versionierter Zuordnung abgleichen. Fehlende, mehrdeutige oder nicht lesbare Daten SHALL sichtbar gemeldet werden, ohne Einträge zu erraten oder zu löschen.

#### Scenario: Mehrdeutiges Profil

- **WHEN** ein Sheet-Profil oder XML-Eintrag nicht eindeutig zugeordnet werden kann
- **THEN** bleibt die betroffene Waffe unverändert und die Unklarheit erscheint im Prüfbericht
- **AND** eindeutig zugeordnete andere Waffen können geprüft werden

#### Scenario: Snapshot fehlt oder ist unbrauchbar

- **WHEN** der geprüfte Snapshot fehlt oder fehlerhaft ist
- **THEN** werden Waffenwerte und Eigenschaften nicht geleert oder gelöscht
- **AND** wird der fehlende Abgleich sichtbar gemeldet

### Requirement: Bestehender Prüf- und Veröffentlichungsweg

Der Abgleich SHALL XML-Änderungen in einem Prüf-PR vorschlagen und das versionierte XML nach dessen Merge über den bestehenden Workflow veröffentlichen. Andere Regeltypen SHALL ihren bisherigen Abgleich behalten.

#### Scenario: XML-Prüf-PR wird gemergt

- **WHEN** eine geprüfte XML-Änderung auf `main` gelangt
- **THEN** lädt der bestehende Workflow das XML nach Nextcloud

#### Scenario: Waffentext wird übertragen

- **WHEN** Eigenschaften aus Spalte I für eine Waffe übernommen werden
- **THEN** erfolgt die Übernahme deterministisch ohne KI-Umschreibung
