## Context

Kapitelnotizen enthalten Navigationslisten, die im PDF redundant sind. Der PDF-Build entfernt bereits Fußnavigation.

## Goals / Non-Goals

**Ziel:** Ausdrücklich markierte Navigation nur im PDF auslassen. **Nicht Ziel:** Alle Listen oder normale Regelverweise automatisch entfernen.

## Decisions

HTML-Kommentare `<!-- pdf-exclude:start -->` und `<!-- pdf-exclude:end -->` markieren einen Bereich; der PDF-Preprocessor entfernt ihn vor der allgemeinen Kommentarbereinigung. Ungültige Marker schlagen den Build fehl. In Markdown und Obsidian bleibt der Inhalt erhalten.

Reine Navigationslisten in den ins PDF eingebundenen Regelnotizen werden markiert, wenn ihre verlinkten Notizen bereits im Buch eingebunden sind. Regeltexte, normale Listen und unabhängige Katalogseiten bleiben erhalten.

## Risks / Trade-offs

Die Markierung ist im Quelltext sichtbar; ein fehlerhafter oder nicht geschlossener Bereich wird ausdrücklich gemeldet statt Inhalte unbemerkt zu verwerfen.

## Content and Link Impact

Die bestehenden Links bleiben im Vault unverändert; die PDF-Buchstruktur wird nicht geändert.

## Validation Strategy

Repräsentative markierte und unmarkierte Listen sowie fehlerhafte Marker und Codeblöcke testen; Links und Regelbuchtests prüfen. Der PDF-Build erfolgt nach Merge auf main.
