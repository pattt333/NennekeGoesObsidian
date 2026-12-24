# open-rule-questions Specification

## Purpose
Ungeklärte Regelentscheidungen im jeweiligen Kapitel sichtbar und aktuell halten.
## Requirements
### Requirement: Offene Regelpunkte im Kapitel sichtbar halten

Ein Kapitel mit bekannten ungeklärten Regelentscheidungen SHALL diese in einem Abschnitt „Offene Punkte“ neben den Designprinzipien aufführen und als ungeklärt kennzeichnen.

#### Scenario: Eine Regelentscheidung ist offen

- **WHEN** eine ungeklärte Regelentscheidung für ein Kapitel bekannt wird
- **THEN** wird sie im Abschnitt „Offene Punkte“ des Kapitels aufgeführt

#### Scenario: Alle Punkte sind geklärt

- **WHEN** alle aufgeführten Punkte geklärt sind
- **THEN** wird der Abschnitt entfernt statt leer beibehalten

