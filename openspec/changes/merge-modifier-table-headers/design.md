## Context

Mehrere Tabellen haben eine gemeinsame Titelzeile und paarweise gruppierte Beschreibung/Wert-Spalten. In Artefakttabellen sind Gruppen sowie teils veraltete LaTeX-Spaltenanweisungen im Markdown sichtbar. HTML-Tabellen mit Zellspannen werden im PDF-Build unterstützt.

## Goals / Non-Goals

**Goals:** Eindeutige zusammengehörige Tabellenzellen in Obsidian und PDF verbinden und alle Regelwerte, Texte und Linkziele erhalten.

**Non-Goals:** Regeln ändern, unklare Tabellen eigenmächtig deuten, persönliche Arbeitsänderungen committen.

## Decisions

Bei Modifikatortabellen überspannt der Titel alle Spalten und jede Gruppierung ihr zusammengehöriges Beschreibungs-/Wertepaar. Analog werden eindeutige Titel- und Gruppenzellen anderer Tabellen sowie klar erkennbare LaTeX-Spaltenartefakte in Artefakttabellen strukturell umgestellt. Markdown-Links innerhalb der HTML-Tabelle werden in gleichwertige HTML-Links umgewandelt; Zeichen wie `<` und `&` werden HTML-korrekt maskiert. Sonstige Regeln bleiben unverändert. Unklare Verfolgungsjagd-Tabellen werden separat gemeldet.

## Content and Link Impact

Dateien und Anker bleiben bestehen, sodass keine Weiterleitungen nötig sind. Die Linkvalidierung prüft HTML-Dateilinks. Bestehende Nutzeränderungen in derselben Datei werden im Arbeitsbaum erhalten und außerhalb des Aufgaben-Commits gehalten.

## Risks / Trade-offs

- HTML-Tabellen sind aufwendiger zu bearbeiten; Umstellung beschränkt sich auf tatsächlich benötigte Zellspannen.
- Legacy-Spaltenfragmente werden nur entfernt, wo sie erkennbar Layoutanweisungen statt Regeltext sind.
- Der PDF-Build verwendet den aktuellen lokalen Stand einschließlich uncommitteter Nutzeränderungen.

## Offene Punkte

- Die Kopfzeilen der Verfolgungsjagd-Tabelle mit „Verfolgter“, „Verfolger“ und „Probe“ sind mehrdeutig angeordnet. Ihre beabsichtigte Zuordnung soll vor einer Umstellung gemeinsam geklärt werden.

## Validation Strategy

Text und Werte vergleichen, Linkvalidierung und `npm run rulebook:test` ausführen, repräsentative PDF-Seiten und verbundenen Zellen prüfen. Die Obsidian-Sichtprüfung übernimmt der Nutzer. Keine End-to-End-Tests.
