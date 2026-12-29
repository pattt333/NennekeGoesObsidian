## Context

Kapitel enthalten unterschiedlich lange Designprinzipien, teils mit Unterüberschriften. Einige enden ohne neue Überschrift im selben Markdown-Dokument. Typst erzeugt bereits mehrseitige Tabellen; besonders Vorteilszeilen können dabei geteilt werden.

## Goals / Non-Goals

**Goals:** Ein nach Kapiteln geordneter Designanhang im PDF; weniger unglückliche Umbrüche; reale PDF-Vorschau als Branch-Artefakt.

**Non-Goals:** Regeländerungen, garantierte feste Seitenzahlen, manuelle Umbruchmarken im ganzen Buch oder Veröffentlichung des Test-PDFs.

## Decisions

Unauffällige Markierungen in den betroffenen Markdown-Dateien grenzen Designprinzipien eindeutig ab, auch wenn unmittelbar darauf Fließtext folgt. Der PDF-Build sammelt diese Bereiche in Buchreihenfolge und hängt sie nach den Regeln als eigenes Kapitel an. Unterüberschriften bleiben erhalten; die allgemeine Einleitung zum Regeldesign bleibt am Anfang. Vault-Inhalt und Links bleiben erhalten. Regeln für Tabellenzeilen und Überschriften werden zentral im Typst-Filter gesetzt; lange Inhalte dürfen weiterhin umbrechen, wenn sie nicht auf eine Seite passen. Der bestehende manuell startbare `build.yml`-Workflow stellt das PDF als Artefakt bereit.

## Content and Link Impact

Dateipfade und Anker bleiben bestehen; Markierungen sind in Obsidian unsichtbare Kommentare. Es sind keine Weiterleitungen erforderlich.

## Risks / Trade-offs

- Mehr zusammengehaltene Inhalte können mehr Leerraum erzeugen; die Sichtprüfung entscheidet über die Feinabstimmung.
- Überlange Tabellenzellen dürfen den Build nicht verhindern oder Inhalt verlieren; Beispiele prüfen, bei Bedarf gezielt ausnehmen.
- Neue Prinzipien müssen innerhalb der Markierungen ergänzt werden.

## Validation Strategy

Gezielte Tests für Markierungsgrenzen, Inhaltsbewahrung, Nummerierung und Tabellenumbruch; `npm run rulebook:test`, `npm run validate:links`, strenge OpenSpec-Validierung und PDF-Build über GitHub Actions. Der Nutzer übernimmt die Sichtprüfung.
