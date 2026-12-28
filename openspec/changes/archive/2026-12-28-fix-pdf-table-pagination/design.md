## Context

Pandoc setzt Tabellen in Typst-Figuren, die standardmäßig nicht umbrechen, und verteilt sechs Markdown-Spalten gleich breit. Das PDF verwendet mangels Metadaten US Letter mit breiten Rändern.

## Goals / Non-Goals

A4, etwa 1 cm horizontale Ränder für breite Tabellen, umbrechende Tabellen und lesbare Waffenprofile; keine manuelle Umarbeitung der Regeltexte.

## Decisions

Pandoc erhält A4- und Randmetadaten. Eine Typst-Regel erlaubt Tabellenfiguren den Seitenumbruch und stellt ihnen bis auf etwa 1 cm Rand die Seitenbreite bereit; der normale Textrand bleibt erhalten. Ein Pandoc-Filter erkennt den Waffen-Tabellenkopf und verteilt den Platz zugunsten von Name und Eigenschaften; übrige Tabellen und der spezialisierte Gesundheitsfilter bleiben erhalten. Wenn notwendig erhalten unmittelbar benachbarte Inline-Elemente nach Komma einen möglichen Umbruch.

Für Tabellen direkt nach einem Absatz ergänzt der PDF-Build vor der Pandoc-Verarbeitung eine Leerzeile; Codeblöcke und die Markdown-Quellen bleiben unberührt.

## Risks / Trade-offs

Sehr breite oder extrem lange Einzelwörter können weiterhin Ausnahmen benötigen; repräsentative Tabellen und die tatsächliche Seitengröße werden geprüft.

## Content and Link Impact

Vault-Inhalte, bestehende Anker und Navigation bleiben unverändert.

## Validation Strategy

Skript-Selbsttest, isoliertes Rendering repräsentativer Tabellen und Prüfung von A4, Seitenumbruch, Tabellenraster und Gesundheitstabellen; das vorhandene PDF nicht überschreiben.
