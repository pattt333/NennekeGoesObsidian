## ADDED Requirements

### Requirement: Tabellen umbrechen lesbar über Seiten

The PDF build SHALL allow long tables to continue across A4 pages without overlapping text and SHALL distribute weapon table column widths appropriately.

#### Scenario: Mehrseitige Waffentabelle

- **WHEN** a weapon table exceeds the available page height
- **THEN** its rows continue on subsequent pages without overlapping
- **AND** the table header repeats

#### Scenario: Breite Waffentabelle

- **WHEN** a weapon table contains long names and properties
- **THEN** the PDF assigns those columns more width than compact numerical columns
- **AND** the table uses A4 page width with approximately 1 cm horizontal margins

#### Scenario: Tabelle direkt nach Fließtext

- **WHEN** a Markdown table follows a paragraph without a blank line
- **THEN** it is rendered as a table in the PDF without changing the source
