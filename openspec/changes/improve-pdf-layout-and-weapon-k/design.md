## Context

Das Typst-PDF hat derzeit für Tabellen einen breiteren Satzspiegel als für den Fließtext. Der Sheet-Generator schreibt K in den Waffennamen; der Waffenfilter erwartet sechs Spalten. Die gezeigten Vorteile besitzen Überschriften und zusammengehörige Metadatenfelder.

## Goals / Non-Goals

**Goals:** Beidseitig 2 cm Rand für Tabellen, besser unterscheidbare Abschnitte und eigenständige K-Spalten aus den bestehenden Sheetdaten.

**Non-Goals:** Regeländerungen, neue Datenquellen oder zusätzliche Navigation.

## Decisions

Der bestehende Typst-Filter begrenzt Tabellen auf die gewünschte Seitenbreite und behält Seitenumbruch und Zeilenraster bei. Überschriften und Absätze erhalten maßvoll mehr Abstand; die Angaben innerhalb einzelner Vorteile bleiben als Gruppe erkennbar. Der Sheet-Generator und seine PDF-Spaltenzuordnung werden gemeinsam auf sieben Spalten umgestellt; der bestehende Snapshot liefert die bereits versionierten K-Werte zur einmaligen Aktualisierung der Markdown-Tabelle, ohne eine veraltete Sheet-Abfrage vorzugeben.

## Content and Link Impact

Nur generierte Tabelleninhalte ändern ihre Darstellung; Namen, Werte, Überschriften, Anker und Pfade bleiben erhalten. Es ist keine Weiterleitung nötig.

## Risks / Trade-offs

Schmalere Tabellen und eine zusätzliche Spalte können Zeilen erhöhen: Verhältnisse und Umbruch werden mit repräsentativen Tabellen geprüft. Mehr Weißraum kann mehr Seiten beanspruchen.

## Validation Strategy

Sheet-Generator mit Testdaten und dem versionierten Snapshot prüfen, PDF-Filtertests und Linkvalidierung ausführen, sofern verfügbar ein kleines PDF mit Vorteil- und langen Waffentabellen sichtbar kontrollieren. Der vollständige PDF-Build läuft erst nach Merge auf main.
