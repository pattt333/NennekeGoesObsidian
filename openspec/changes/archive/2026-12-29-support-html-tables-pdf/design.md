## Context

Pandoc interpretiert HTML-Tabellen in Markdown bisher als rohe HTML-Fragmente; der Typst-Writer verliert dadurch Tabellenstruktur und Links. Beim Lesen als HTML erzeugt Pandoc hingegen native Tabellen mit Zellspannen.

## Goals / Non-Goals

**Goals:** HTML-Tabellen in Vault-Markdown mit `colspan`, `rowspan`, HTML-Formatierung und Links als native Pandoc-Tabellen in PDF. Fehlende relative HTML-Linkziele werden geprüft.

**Non-Goals:** Vault-Inhalte umschreiben, beliebiges CSS oder JavaScript rendern oder bestehendes Verhalten relativer PDF-Links generell neu definieren.

## Decisions

Der PDF-Preprocessor isoliert vollständige HTML-Tabellen außerhalb von Codeblöcken und umschließt sie intern mit einem Raw-HTML-Block. Ein separater erster Lua-Filter liest jeden solchen Block mit Pandocs HTML-Reader und ersetzt ihn durch native Pandoc-Tabellen. Die vorhandenen Typografie- und Tabellenfilter arbeiten anschließend auf diesen Tabellen weiter. Unvollständige Tabellen führen zu einer verständlichen Fehlermeldung. HTML-Linkziele bleiben erhalten; relative Vault-Dateilinks erhalten dieselbe Validierung und PDF-Semantik wie bestehende Markdown-Links. Für PDF-interne Sprünge werden vorhandene `#anker` unterstützt. Markdown-Syntax innerhalb einer HTML-Tabelle ist keine zugesagte HTML-Reader-Funktion.

## Content and Link Impact

Keine Dateien werden verschoben oder umbenannt. HTML-Links auf Vault-Dateien werden relativ zur Quellnotiz aufgelöst und wie bestehende Markdown-Links überprüft; externe Links und lokale Anker bleiben erhalten. HTML-Beispiele in Codeblöcken werden nicht importiert.

## Risks / Trade-offs

- HTML- und Markdown-Parser unterscheiden sich; HTML-Tags statt Markdown-Formatierung in HTML-Zellen verwenden.
- Komplexe Tabellen mit Zellspannen oder sehr langen Zellen können Layoutgrenzen erreichen; mehrseitige Proben und klare Fehler prüfen.
- CSS-Unterstützung ist nicht zugesichert; bestehende Tabellenfilter bleiben für Rahmen und Layout verantwortlich.

## Validation Strategy

Testfälle für HTML-Tabellen und Markdown-Nachbartext, mehrseitige Tabellen, Zellspannen, Links/Formatierung, Codefences, doppelte Tabellen, fehlerhafte Tabellen und bestehende Markdown-Ausgabe; Linkvalidierung, Rulebook-Tests und OpenSpec-Validierung. Ein kleines repräsentatives PDF und der bestehende GitHub-Workflow prüfen die Ausgabe; Nutzer sichtet das Ergebnis.
