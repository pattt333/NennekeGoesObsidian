## Why

Normale Markdown-Tabellen unterstützen keine verbundenen Zellen. HTML-Tabellen funktionieren in Obsidian, verlieren aber im bisherigen Markdown-zu-PDF-Build ihre Tabellenstruktur.

## What Changes

- HTML-Tabellen in Markdown werden für den PDF-Build als Pandoc-Tabellen eingelesen und unterstützen `colspan`, `rowspan`, Formatierungen und Links.
- Beispiele innerhalb von Codeblöcken bleiben unverändert; normale Markdown-Tabellen und bestehende Inhalte behalten ihr Verhalten.
- Die Linkprüfung berücksichtigt HTML-Links in Tabellen. Die Autorenanleitung beschreibt Syntax, Grenzen und Seitenumbrüche.

## Capabilities

### New Capabilities

- `pdf-html-tables`: HTML-Tabellen aus Vault-Markdown mit verbundenen Zellen im PDF, einschließlich Links und sicherer Behandlung von Beispielen.

### Modified Capabilities

Keine.

## Impact

Betroffen sind PDF-Build-Skripte und ein Pandoc-Filter, die Linkvalidierung, Tests und `docs/MARKDOWN_AUTHORING.md`. Vault-Dateien, ihre Navigation und bestehende Nutzeränderungen bleiben erhalten.

## Validation Impact

Gezielte Tests für Zellen, HTML-Links, relative Verweise, Formatierungen, Codeblöcke, fehlgeschlagene Eingaben und mehrseitige Tabellen; bestehende PDF-Filtertests und `npm run validate:links`; PDF-Probe und GitHub-Build. Keine zusätzlichen End-to-End-Tests.
