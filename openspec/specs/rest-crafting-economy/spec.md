# rest-crafting-economy Specification

## Purpose
Die abgestimmten Regeln für Rast, Herstellung und Handel im Regelwerk festhalten.
## Requirements
### Requirement: Einheitliche Herstellungs- und Handelsregeln

Das Regelwerk MUST abgestimmte Regeln für Materialien, Werkstätten, Fertigung und Handel konsistent darstellen.

#### Scenario: Eine Waffe wird verbessert

- **WHEN** eine Waffe aufgewertet wird
- **THEN** zählt der neue K-Wert für die Mindest-MQ und die Waffe überschreitet weder fünf Aufwertungen noch K15

#### Scenario: Ein Verbrauchsgut wird hergestellt

- **WHEN** ein Rezept mit gewünschter GQ hergestellt wird
- **THEN** entsteht eine Anwendung und jede GQ entspricht einer angesagten HQ

#### Scenario: Material wird gehandelt

- **WHEN** ein Materialpaket gekauft wird
- **THEN** hängen Verfügbarkeit und Preis von der MQ und den vereinbarten Handelsregeln ab

