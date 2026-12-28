## ADDED Requirements

### Requirement: Waffenquelle aus Google Sheets

Der Sync SHALL das Tabellenblatt „Gegenstände“ des angegebenen Google Sheets als maßgebliche Datenquelle für Waffenprofile verwenden und ausschließlich Werte aus Spalten A bis I lesen.

#### Scenario: Ein Profil wird gelesen

- **WHEN** eine verwendbare Waffenzeile im Sheet vorhanden ist
- **THEN** werden Talentgruppe, Name und benötigte Werte aus A–I einschließlich angezeigter Formelergebnisse übernommen
- **AND** Spalten J und folgende werden für die Waffenprofile nicht ausgewertet

#### Scenario: Crewname im Sheet

- **WHEN** eine Crew im Sheet „(Fernkampf)“ im Namen trägt
- **THEN** erscheint dieser Name unverändert in der generierten Tabelle und im PDF
- **AND** der Export fügt den Zusatz nicht eigenständig hinzu

### Requirement: Versionierte Markdown-Tabellen nach Talent

Der Sync SHALL Markdown-Tabellen pro Talentgruppe erzeugen, die im Repository überprüfbar sind und nach Merge für den PDF-Build verwendet werden. Das Waffenkapitel SHALL die automatische Herkunft aus dem Sheet erklären.

#### Scenario: Talentgruppe mit mehreren Waffen

- **WHEN** mehrere gültige Waffen derselben Talentgruppe angehören
- **THEN** erscheinen sie in einer gemeinsamen Tabelle dieser Talentgruppe ohne zusätzliche Einteilung nach Fertigkeiten

#### Scenario: Mehrere Einsatzvarianten

- **WHEN** Waffen denselben Namen in unterschiedlichen Talentgruppen haben
- **THEN** bleiben ihre Profile getrennt und werden nicht anhand des Namens überschrieben

#### Scenario: Nach dem Merge des Sync-PRs

- **WHEN** die erzeugten Markdown-Tabellen nach `main` gemergt werden
- **THEN** baut der PDF-Workflow das Regelbuch aus diesem eingecheckten Stand

### Requirement: Nicht übernommene Waffen sichtbar melden

Der Sync SHALL einzelne nicht übernommene Waffen mit Namen, Sheet-Zeilennummer und Grund im Prüf-PR kommentieren und SHALL die Verarbeitung der übrigen Waffen fortsetzen.

#### Scenario: Einzelne unbrauchbare Zeile

- **WHEN** eine einzelne Waffenzeile nicht eindeutig verarbeitet werden kann
- **THEN** werden die übrigen gültigen Zeilen verarbeitet
- **AND** die ausgelassene Zeile wird im PR-Kommentar mit Grund aufgeführt

#### Scenario: Viele ausgelassene Zeilen

- **WHEN** die vollständige Liste nicht in einen GitHub-Kommentar passt
- **THEN** wird sie vollständig auf mehrere Kommentare verteilt

#### Scenario: Nur Prüfhinweise ohne Tabellenänderung

- **WHEN** ausgelassene Zeilen vorliegen, aber die generierten Tabellen unverändert sind
- **THEN** ermöglicht ein versionierter Prüfbericht trotzdem einen Prüf-PR mit Kommentar

### Requirement: Keine leere Ausgabe bei Quellfehlern

Der Sync SHALL bestehendes Markdown erhalten, wenn keine verlässliche Gesamtausgabe erzeugt werden kann, und den Fehler sichtbar melden.

#### Scenario: Sheet nicht erreichbar oder vollständig unbrauchbar

- **WHEN** die Quelle nicht geladen werden kann oder keine verlässlichen Waffendaten liefert
- **THEN** werden die bestehenden Tabellen nicht durch eine leere Ausgabe ersetzt
- **AND** der unabhängige PDF-Workflow bleibt nutzbar

### Requirement: Bestehende Navigation und Referenzen erhalten

Die Umstellung SHALL bestehende Regelverweise und eine eindeutige PDF-Einbindung der Waffentabellen erhalten.

#### Scenario: Alte Waffen-Notiz wird umstrukturiert

- **WHEN** ihre Tabellen durch Talenttabellen ersetzt werden
- **THEN** führen bestehende Links und Anker zu erreichbaren Inhalten
- **AND** erscheint keine Waffentabelle doppelt im PDF

### Requirement: Prüfbarer Sync ohne direkten Main-Commit

Der Sync SHALL einen Prüf-PR statt eines direkten Bot-Commits auf `main` erstellen und SHALL wiederholbar manuell sowie per konfigurierbarem Zeitplan gestartet werden können.

#### Scenario: Daten im Sheet ändern sich

- **WHEN** ein späterer Sync einen anderen verwendbaren Waffenstand liest
- **THEN** zeigt ein Prüf-PR die entsprechenden Markdown-Änderungen und eventuelle ausgelassene Zeilen

#### Scenario: Menschliche Änderungen am Prüf-PR

- **WHEN** ein erneuter Sync auf einen vorhandenen Prüf-PR trifft
- **THEN** werden menschliche Änderungen nicht überschrieben
