## ADDED Requirements

### Requirement: Versionierte Heldensoftware-Datenbank

Das Repository SHALL die bereitgestellte XML als verbindliche, für die Heldensoftware bestimmte Datei versionieren und softwarespezifische Inhalte bei gezielten Änderungen erhalten.

#### Scenario: XML wird übernommen

- **WHEN** die XML erstmals ins Repository aufgenommen wird
- **THEN** bleiben DOCTYPE, interne Entity, UTF-8-Inhalte, Einstellungen, Plugins, Löschanweisungen und Skripte erhalten

#### Scenario: Ein Regeleintrag wird geändert

- **WHEN** ein abgegrenzter XML-Eintrag aktualisiert wird
- **THEN** bleiben nicht betroffene Einträge und softwarespezifische Felder erhalten und die XML ist wohlgeformt

### Requirement: Nachvollziehbarer Regelabgleich

Der Abgleich SHALL die aktuellen relevanten Markdown-Regeln mit der XML vergleichen und Zuordnungen, Abweichungen sowie unklare oder nicht unterstützte Fälle nachvollziehbar melden. Offene Abweichungen SHALL bei späteren Läufen sichtbar bleiben.

#### Scenario: Mehrere XML-Einträge gehören zu einem Regelabschnitt

- **WHEN** ein Regelabschnitt mehrere Stufen eines Vorteils beschreibt
- **THEN** können alle zugehörigen XML-Einträge getrennt zugeordnet und geprüft werden

#### Scenario: Mehrdeutiger Name

- **WHEN** Vorteil und Manöver denselben Namen haben oder eine Zuordnung nicht eindeutig ist
- **THEN** unterscheidet der Vergleich die XML-Typen und meldet unsichere Zuordnungen zur Prüfung

#### Scenario: Bestehende Abweichung ohne neue Markdown-Änderung

- **WHEN** eine bereits gemeldete Abweichung weiterhin besteht
- **THEN** erscheint sie auch bei späteren Prüfungen und wird nicht allein wegen unveränderter Quelldatei übersehen

#### Scenario: Ausgangsbestand

- **WHEN** der erstmalige Vollabgleich ausgeführt wird
- **THEN** werden bestehende Abweichungen, nicht zugeordnete Inhalte und Umfang des Abgleichs berichtet

### Requirement: Prüfbarer KI-gestützter Änderungsvorschlag

Der Workflow SHALL nach relevanten Änderungen auf `main` DeepSeek für die Prüfung freier Texte einsetzen und bei eindeutig begründbaren Abweichungen einen Prüf-Pull-Request mit XML-Diff, Quellen und offenen Fragen bereitstellen. Menschliche Prüfung SHALL vor Übernahme nach `main` erfolgen.

#### Scenario: Inhalt einer zugeordneten Regel ändert sich

- **WHEN** eine relevante Regeländerung auf `main` mit zugehöriger XML abweicht
- **THEN** zeigt der Prüf-PR die vorgeschlagene feldbezogene XML-Änderung und ihre Regelquelle

#### Scenario: Unsichere Umbenennung oder fehlgeschlagene KI-Prüfung

- **WHEN** eine Zuordnung unsicher ist oder die KI-Antwort fehlt, fehlerhaft oder nicht auswertbar ist
- **THEN** wird der Punkt als ungeklärt gemeldet und nicht als bestätigte Änderung oder Gleichstand behandelt

#### Scenario: Wiederholte Ausführung

- **WHEN** der Workflow erneut läuft oder ein Prüf-PR bereits existiert
- **THEN** erzeugt er keinen leeren PR und überschreibt keine menschlichen Änderungen im vorhandenen PR

### Requirement: Veröffentlichung der XML nach Nextcloud

Der Workflow SHALL eine auf `main` geänderte versionierte XML im vorgesehenen Nextcloud-Ordner unter einem stabilen Namen veröffentlichen und Fehler sichtbar melden.

#### Scenario: Prüf-PR mit XML-Änderung wird gemergt

- **WHEN** eine XML-Änderung durch einen Merge auf `main` gelangt
- **THEN** wird die XML des aktuellen `main`-Stands nach Nextcloud hochgeladen, sodass ein verspäteter Lauf keine ältere Version überschreibt

#### Scenario: Nur Markdown ändert sich

- **WHEN** ein Push auf `main` die XML nicht ändert
- **THEN** wird kein XML-Upload wegen dieses Pushs ausgelöst

#### Scenario: Upload schlägt fehl

- **WHEN** Nextcloud den Upload nicht annimmt
- **THEN** ist der Fehler im Workflow sichtbar und der Upload kann erneut angestoßen werden

### Requirement: Unabhängiger PDF-Workflow

Der XML-Abgleich SHALL die bestehende PDF-Erstellung und -Veröffentlichung nicht vom Erfolg der KI-Prüfung abhängig machen.

#### Scenario: Abgleich schlägt fehl

- **WHEN** die KI-Prüfung ausfällt
- **THEN** kann der bestehende PDF-Workflow unabhängig davon fortgesetzt werden
