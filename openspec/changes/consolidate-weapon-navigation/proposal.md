## Why

Waffenregeln werden in einer Datei zusammengeführt. Verweise und Bucheinbindungen auf die entfernten Dateien funktionieren dadurch nicht mehr.

## What Changes

- Verweise, Regelindex und Bucheinbindung an die zusammengeführten Waffenregeln und generierten Talenttabellen anpassen.
- Den bestehenden Tierregeltext erhalten und zielgenaue Abschnittsanker für erhaltene Inhalte bereitstellen.
- Keine Regelmechaniken oder generierten Waffendaten ändern.

## Capabilities

### New Capabilities

- `consolidated-weapon-navigation`: Erreichbare Waffenregeln und Tabellen nach Zusammenführung.

### Modified Capabilities

Keine.

## Impact

Waffenregeln im Vault, interne Markdown-Links, Regelindex und PDF-Bucheinbindung; keine neuen Werkzeuge oder externen Dienste.

## Validation Impact

Link-, Metadaten- und Orphan-Prüfung sowie Buchauflösung; gezielte Prüfung der Waffenabschnitte. Der PDF-Build läuft wie vereinbart nach Merge auf main.
