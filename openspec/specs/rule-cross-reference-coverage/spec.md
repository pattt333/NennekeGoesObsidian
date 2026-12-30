## Purpose

Eindeutige fachliche Regelverweise im Vault navigierbar und ungeklärte Fälle nachvollziehbar halten.

## Requirements

### Requirement: Eindeutige fachliche Voraussetzungen verlinken
Eindeutig einer vorhandenen Einzelregel zugeordnete Voraussetzungen SHALL im Vault einen navigierbaren Verweis auf die passende Regel erhalten, ohne den Regeltext zu verändern. Nicht eindeutig zuordenbare Fälle SHALL mit Quellkontext dokumentiert werden.

#### Scenario: Vorteil als Manövervoraussetzung
- **WHEN** eine Manövervoraussetzung einen eindeutig vorhandenen Kampfvorteil benennt
- **THEN** verweist der Name auf dessen vorhandene Regel und bleibt in Obsidian lesbar

#### Scenario: Mehrdeutiger Name
- **WHEN** ein erwähnter Vorteil nicht eindeutig zuordenbar ist
- **THEN** bleibt der Text unverändert und der Fall wird zur Prüfung gemeldet
