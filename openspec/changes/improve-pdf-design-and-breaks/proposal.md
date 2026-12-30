## Why

Designprinzipien sollen im PDF von Spielregeln unterscheidbar bleiben. Seitenumbrüche sollen kurze zusammengehörige Inhalte und Tabellenzeilen möglichst nicht auseinanderreißen.

## What Changes

- Die kapitelbezogenen Designprinzipien erscheinen im PDF gesammelt in einem eigenen Anhang; im Vault bleiben sie bei ihren Kapiteln.
- Der PDF-Build hält Überschriften und Tabellenzeilen möglichst zusammen und verbessert den Umgang mit Absatzumbrüchen, ohne lange Tabellen oder lange Inhalte unteilbar zu machen.
- Der vorhandene PDF-Workflow wird für eine manuelle Branch-Vorschau verwendet; die Veröffentlichung auf main bleibt unverändert.

## Capabilities

### New Capabilities

- `pdf-design-and-pagebreaks`: PDF-Darstellung von Designprinzipien und schonende Umbrüche zusammengehöriger Regeln.

### Modified Capabilities

Keine.

## Impact

Betroffen sind PDF-Filter und Build-Skripte, Kapiteldateien in `vault/rules/` sowie deren Autorenhinweise. Keine Regelmechaniken, Dateipfade oder Links werden geändert.

## Validation Impact

Gezielte Filter- und Buildtests, Linkvalidierung und ein manuell gestarteter GitHub-PDF-Build prüfen die Änderung; das PDF-Artefakt dient der gemeinsamen Sichtprüfung. Keine End-to-End-Tests.
