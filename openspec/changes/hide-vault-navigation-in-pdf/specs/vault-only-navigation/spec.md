## ADDED Requirements

### Requirement: Navigation nur im Vault anzeigen

Der PDF-Build SHALL ausdrücklich markierte Vault-Navigationsbereiche auslassen und unmarkierte Inhalte erhalten.

#### Scenario: Markierte Kapitelnavigation

- **WHEN** eine Navigationsliste als Vault-only markiert ist
- **THEN** bleibt sie in Obsidian sichtbar und erscheint nicht im PDF

#### Scenario: Normale Liste

- **WHEN** eine Liste nicht markiert ist
- **THEN** bleibt sie im PDF erhalten

#### Scenario: Defekte Markierung

- **WHEN** ein Markierungsbereich unvollständig oder ungültig ist
- **THEN** meldet der Build den Fehler statt Inhalte still zu entfernen
