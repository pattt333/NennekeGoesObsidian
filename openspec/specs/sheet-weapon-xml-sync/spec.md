## Purpose

Waffenprofile aus dem geprüften Google-Sheet-Stand nachvollziehbar mit der versionierten Heldensoftware-XML synchronisieren.

## Requirements

### Requirement: Geprüfter Sheet-Stand für XML-Waffen

Der Sheet-Sync SHALL einen strukturierten, versionierten Stand der für Waffen benötigten Daten aus A–I und BZ zusammen mit den Markdown-Tabellen zur Prüfung vorlegen. Spalte BY SHALL für den XML-Abgleich nicht eingelesen oder übernommen werden.

#### Scenario: Nur Waffeneigenschaften ändern sich

- **WHEN** sich eine Eigenschaft in Spalte I ändert
- **THEN** zeigt der Sheet-Prüf-PR den geänderten freizugebenden Stand
- **AND** kann der nachfolgende XML-Abgleich die Änderung erkennen

#### Scenario: Beschreibung in BY ändert sich

- **WHEN** ausschließlich Spalte BY geändert wird
- **THEN** wird daraus keine Änderung des XML-Waffentextes erzeugt

### Requirement: Waffenwerte und Eigenschaften abgleichen

Der XML-Abgleich SHALL den XML-Waffenbestand aus dem vollständigen gültigen Sheet-Snapshot ableiten, bestehende Waffen aktualisieren, fehlende Waffen hinzufügen und XML-Waffen ohne Sheet-Profil im Prüf-PR entfernen. Profile mit mehreren oder allgemein gehaltenen Fertigkeiten bleiben vorerst ausgenommen.

#### Scenario: Keine Trefferpunkte

- **WHEN** eine gültige Waffe keine TP im Sheet hat
- **THEN** stellt die XML sie als schadensfrei mit 0W6+0 dar

#### Scenario: Neue Waffe ohne Kampfstile

- **WHEN** eine Waffe neu ins XML aufgenommen wird
- **THEN** bleibt ihre Kampfstilliste leer

#### Scenario: Neue Waffe im Sheet

- **WHEN** ein Sheet-Profil noch keinen XML-Eintrag hat und alle erforderlichen Werte sicher zugeordnet werden können
- **THEN** enthält der XML-Prüf-PR einen neuen Waffen-Eintrag

#### Scenario: Waffe nur im XML

- **WHEN** eine XML-Waffe keinem Profil im vollständigen gültigen Sheet-Snapshot entspricht
- **THEN** schlägt der XML-Prüf-PR ihre Entfernung vor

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

Der Abgleich SHALL Waffen anhand nachvollziehbarer Identität und gegebenenfalls versionierter Zuordnung abgleichen. Fehlende, mehrdeutige oder nicht lesbare Daten SHALL sichtbar gemeldet werden, ohne Daten zu erraten; ein unvollständiger Snapshot SHALL keine nicht belegbaren Löschungen auslösen.

#### Scenario: Mehrdeutiges Profil

- **WHEN** ein Sheet-Profil oder XML-Eintrag nicht eindeutig zugeordnet werden kann
- **THEN** bleibt der XML-Waffenbestand unverändert und die Unklarheit erscheint im Prüfbericht
- **AND** werden andere Regeltypen weiterhin geprüft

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

### Requirement: Ladezeiten regelkonform übertragen
Der XML-Waffenabgleich SHALL bei einer im Sheet angegebenen Ladezeit die Waffeneigenschaft `Ladezeit (1KR)` vorschlagen. Ein abweichender numerischer KR-Wert SHALL mit Waffenname, Zeile und tatsächlichem Wert im Prüfbericht erscheinen. Unverständliche Angaben SHALL keine unbelegten Waffenänderungen auslösen.

#### Scenario: Ladezeit eine Kampfrunde
- **WHEN** eine gültige Waffe im Sheet `1KR` als Ladezeit hat
- **THEN** enthält ihr XML-Vorschlag `Ladezeit (1KR)` und der Waffenabgleich wird fortgesetzt

#### Scenario: Abweichende Ladezeit
- **WHEN** eine gültige Waffe im Sheet `2KR` als Ladezeit hat
- **THEN** enthält ihr XML-Vorschlag `Ladezeit (1KR)` und der Prüfbericht nennt die abweichenden `2KR` und die Sheet-Zeile

#### Scenario: Nicht interpretierbarer Wert
- **WHEN** die Ladezeit nicht interpretierbar ist
- **THEN** werden keine unbelegten Änderungen am XML-Waffenbestand vorgeschlagen und der Grund wird gemeldet
