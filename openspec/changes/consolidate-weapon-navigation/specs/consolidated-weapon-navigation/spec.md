## ADDED Requirements

### Requirement: Waffenregeln bleiben erreichbar

Interne Links SHALL auf vorhandene Waffenabschnitte und Tabellen verweisen; das Buch SHALL die Inhalte einmal einbinden.

#### Scenario: Waffeneigenschaft aus Vorteil öffnen

- **WHEN** ein Vorteil auf eine Waffeneigenschaft verweist
- **THEN** führt der Link zum entsprechenden Anker der zusammengeführten Waffenregeln

#### Scenario: Buchstruktur auflösen

- **WHEN** die Buchstruktur aufgelöst wird
- **THEN** sind alle eingebundenen Dateien vorhanden und Waffenregeln erscheinen nicht doppelt

### Requirement: Tierregeltext erhalten

Der bisherige Tierregeltext SHALL bei der Zusammenführung erreichbar bleiben.

#### Scenario: Tierregeln lesen

- **WHEN** die Waffenregeln geöffnet werden
- **THEN** sind die bisherigen Hinweise zu Kampftieren und ihren Manövern lesbar
