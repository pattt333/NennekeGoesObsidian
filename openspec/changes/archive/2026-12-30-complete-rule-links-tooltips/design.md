## Context

Manöver und andere Regeltexte enthalten unverlinkte Referenzen. Der PDF-Build kann eindeutige Vorteilszeilen bereits als Tooltip verwenden, erkennt aber nur bestimmte Gruppenanker und Linkbeschriftungen. Mehrere Einzelnotizen enthalten mehrere eigenständige Vorteile.

## Goals / Non-Goals

**Goals:** Systematische Bestandsaufnahme, sichere Ergänzung eindeutiger Querverweise und vollständige Tooltip-Texte für eindeutig zuordenbare Einzelregeln und Tabellenzeilen.

**Non-Goals:** Regeländerungen, erratene Bedeutungen, Massenverlinkung zufällig gleicher Begriffe, neue externe Dienste oder künstlich verfasste Zusammenfassungen.

## Decisions

1. Fachliche Referenzen anhand erkennbarer Voraussetzungen und eindeutiger Ziele ergänzen; Name und Regeltext unverändert lassen. Mehrdeutiges oder fehlendes Ziel wird im Prüfbericht festgehalten.
2. Tabellenzeilen anhand des konkreten Zieldokuments, seines gültigen Abschnitts und eindeutiger Bezeichnung zuordnen. Bekannte beschreibende Präfixe dürfen entfernt werden, wenn das Ergebnis eindeutig ist. Gruppenverweise erhalten keinen Einzelzeilen-Tooltip.
3. Für eindeutig getrennte Einzelregeln innerhalb einer Notiz gelten stabile Ziele und vollständige Textgrenzen. Bestehende Anker und Navigation bleiben erhalten.

## Content and Link Impact

Es werden Links und gegebenenfalls kompatible Anker in bestehenden Vault-Dateien ergänzt. Keine Dateien werden verschoben oder umbenannt; bestehende Wiki- und Markdown-Links bleiben gültig.

## Risks / Trade-offs

- [Gleichnamige oder fehlende Regel] → Keine automatische Zuordnung; Bericht mit Quellkontext.
- [Tooltip enthält benachbarte Regel oder nur Teiltext] → Strukturbezogene Grenzen und gezielte Tests; unsichere Fälle auslassen.

## Validation Strategy

Repräsentative echte Voraussetzungen, Vorteile, Tabellen und mehrdeutige Fälle prüfen; `npm run validate:links`, Skript- und Regelbuchtests sowie `openspec validate --strict` ausführen. Kein zusätzlicher End-to-End-Test; PDF-Gesamtbuild bei Main-Merge.
