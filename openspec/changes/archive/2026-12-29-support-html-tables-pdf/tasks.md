## 1. HTML-Tabellen und Links

- [x] 1.1 HTML-Tabellen außerhalb von Codeblöcken für den Pandoc-HTML-Reader isolieren und als native Tabellen in den PDF-Build integrieren.
- [x] 1.2 HTML-Links in Tabellen validieren und Formatierung sowie bestehende Linksemantik erhalten.
- [x] 1.3 Autorenanleitung und gezielte Tests für verbundene Zellen, Links, Fehlerfälle und mehrseitige Tabellen ergänzen.

## 2. Prüfung und Bereitstellung

- [x] 2.1 `npm run rulebook:test`, `npm run validate:links` und strenge OpenSpec-Validierung durchführen; bei neuen oder verschobenen Vault-Dateien `npm run validate:orphans`, Docsify-Vorschau bei Präsentationsänderung.
- [x] 2.2 Repräsentatives PDF prüfen, Diff prüfen und nach bestandenen Prüfungen automatisch committen und auf den Testbranch pushen.
- [x] 2.3 GitHub-PDF-Build zur Sichtprüfung bereitstellen; bestehende Nutzeränderungen nicht committen.
