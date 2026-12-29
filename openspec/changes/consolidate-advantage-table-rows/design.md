## Context

In vielen zweispaltigen Tabellen stehen Attribute, weitere Voraussetzungen und Kosten in separaten Zeilen vor der zugehörigen Regel. Obsidian unterstützt HTML-Zeilenumbrüche innerhalb von Markdown-Zellen; Pandoc entfernt diese bei Typst-Ausgabe ohne gesonderte Behandlung. Der XML-Abgleich liest jeweils eine Tabellenzeile als Vorteil.

## Goals / Non-Goals

**Goals:** Je Vorteil eine Zeile, richtige Zuordnung aller Voraussetzungen und Kosten, lesbare Ausgabe im Vault und PDF, erhaltene XML-Kandidaten.

**Non-Goals:** Regeländerungen, Neuinterpretation allgemeiner Bedingungen, veränderte Dateipfade oder manuelle XML-Aktualisierung.

## Decisions

Eindeutig aufeinanderfolgende Voraussetzung-Zeilen mit leerer Vorteilsspalte werden mit der unmittelbar folgenden Vorteilszeile zusammengeführt; `<br>` trennt die ursprünglichen Zellinhalte. Nicht eindeutig zuordenbare Zeilen bleiben unverändert und werden berichtet. Der PDF-Filter konvertiert HTML-Zeilenumbrüche zu echten Pandoc-Zeilenumbrüchen; die XML-Textnormalisierung ersetzt sie durch Leerzeichen. Tabellen und ihre Zeilen dürfen weiterhin bei Bedarf umbrechen.

Die XML-Tests zeigten außerdem einen bestehenden Fehler nach Einführung der separaten K-Spalte: Waffenfelder wurden um eine Spalte verschoben gelesen. Die Erkennung berücksichtigt deshalb den tatsächlichen Tabellenkopf und bleibt mit älteren sechsspalten Tabellen kompatibel.

## Content and Link Impact

Nur die Tabellenstruktur ändert sich; Zellinhalte, Reihenfolge, Dateien und Links bleiben erhalten. Keine Umleitungen nötig.

## Risks / Trade-offs

- Mehrere Typen von Voraussetzungen und globale Bedingungen erfordern eine vorsichtige Gruppierung und Inhaltsprüfung.
- Mehrzeilige Tabellenzellen müssen von Obsidian, Typst und XML-Auswertung unterstützt werden; gezielte Tests decken dies ab.

## Validation Strategy

Vergleich aller Zellinhalte und Vorteilskandidaten vor und nach der Umstellung, Link- und XML-Tests, Pandoc-Filtertest und PDF-Artifact in GitHub Actions. Bei geänderter Docsify-Präsentation übernimmt der Nutzer die Sichtprüfung. Keine neuen Dateien im Vault.
