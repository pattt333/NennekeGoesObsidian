## MODIFIED Requirements

### Requirement: PDF-only readable vertical rhythm

The PDF build SHALL apply globally consistent vertical spacing for paragraphs, headings, and lists without changing the Markdown appearance in Obsidian. It SHALL preserve every author-defined blank line beyond a normal paragraph separator as additional PDF-only vertical spacing. Headings and separate rule entries SHALL have enough visual separation while related fields remain recognizably grouped.

#### Scenario: Reading ordinary rulebook prose in the PDF

- **WHEN** a rulebook PDF is built from the vault
- **THEN** consecutive paragraphs, headings, and lists have visually distinct spacing
- **AND** author-defined additional blank lines appear as additional vertical separation
- **AND** the source Markdown files remain unchanged by the typography step

#### Scenario: Reading consecutive advantages

- **WHEN** consecutive advantages with headings and rule fields appear in the PDF
- **THEN** distinct advantages are visually separated and related fields remain recognizably grouped
