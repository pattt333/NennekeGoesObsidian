## Purpose

Keep rulebook PDF tables legible and usable across pages.
## Requirements
### Requirement: Complete PDF table grid

The PDF build SHALL render every Markdown table with visible horizontal and vertical cell separators.

#### Scenario: Reading a standard Markdown table

- **WHEN** a rule note contains a Markdown table included in the book
- **THEN** every row and column boundary is visible in the generated PDF
- **AND** the table's Markdown source remains unchanged

#### Scenario: Rendering the health-segment table

- **WHEN** the coloured health-segment table is included in the PDF
- **THEN** its colour coding remains visible
- **AND** its complete grid remains legible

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
