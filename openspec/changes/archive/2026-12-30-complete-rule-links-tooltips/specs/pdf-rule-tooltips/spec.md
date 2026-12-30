## ADDED Requirements

### Requirement: Einzelne Tabellenregeln und Notizen zuverlässig auflösen
Der PDF-Build SHALL eindeutig referenzierte Einzelregeln aus strukturierten Vorteilstabellen oder Einzelnotizen mit ihrem vollständigen zugehörigen Text als Tooltip anbieten, unabhängig von der Namenskonvention des vorhandenen Gruppenankers.

#### Scenario: Vorteilszeile in einem Kampfstil
- **WHEN** ein Verweis eindeutig eine einzelne Vorteilszeile innerhalb eines Kampfstilabschnitts bezeichnet
- **THEN** enthält der Tooltip die zugehörige Zeile und ihre Voraussetzungen und der Link bleibt anklickbar

#### Scenario: Reine Gruppenreferenz
- **WHEN** ein Verweis eine Gruppe und keine einzelne Zeile bezeichnet
- **THEN** bleibt er ohne irreführenden Einzelregel-Tooltip erhalten
