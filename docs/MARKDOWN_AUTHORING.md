# Nenneke-Regelbuch schreiben

## Grundsatz

Die Markdown-Dateien in vault/ sind die Quelle für den Regelbuch-Build. Regeln werden grundsätzlich dort bearbeitet; die Waffentabellen werden aus dem Google Sheet erzeugt und nach Prüfung eingecheckt. Einrichtung und Ablauf stehen in [Waffentabellen aus Google Sheets](WEAPON_SHEET.md). Git bewahrt ältere Stände nachvollziehbar auf.

## Eine Regelnotiz anlegen

Lege neue Regeln im passenden Unterordner von vault/rules/ an. Jede eigenständig zitierbare Regelnotiz beginnt mit diesem Metadatenblock:

~~~markdown
---
id: rule.kapitel.neue-regel
title: "Neue Regel"
type: rule
tags:
  - kapitel
---

# Neue Regel
~~~

- id ist dauerhaft, kleingeschrieben und punktgetrennt. Nach dem ersten Commit wird er auch bei einer späteren Verschiebung nicht geändert.
- title entspricht der sichtbaren Hauptüberschrift.
- type ist für Regelnotizen rule; die Grundideen des Regeldesigns verwenden design-principles.
- tags dienen nur dem thematischen Auffinden. Mindestens ein Tag ist erforderlich.

Nach größeren Ergänzungen aktualisiert npm run assign:ids fehlende Metadaten. Bestehende IDs werden dabei nicht überschrieben. Mit npm run validate:metadata prüfst du Eindeutigkeit und Vollständigkeit.

## Wiederkehrende Elemente

Nutze Überschriften in der Reihenfolge #, ## und bei Bedarf ###. Tabellen bleiben einfache Markdown-Tabellen:

~~~markdown
| Stufe | Wirkung |
| --- | --- |
| 1 | kurze Wirkung |
~~~

Im PDF erhält jede Markdown-Tabelle automatisch ein vollständiges, dezentes Raster: alle Zeilen und Spalten sind durch feine graue Linien getrennt. Dafür ist keine besondere Markdown-Syntax nötig; Obsidian und Docsify zeigen die Tabelle weiterhin mit ihrer eigenen Darstellung.

### Verbundene Zellen mit HTML

Wenn eine Tabelle verbundene Zellen benötigt, kann sie direkt als HTML in einer Markdown-Datei stehen. Beginne `<table>` auf einer eigenen Zeile außerhalb von Codeblöcken. `colspan` verbindet Spalten, `rowspan` Zeilen. Ein `<thead>` kennzeichnet Tabellenköpfe, die im PDF beim Seitenumbruch wiederholt werden:

~~~html
<table>
  <thead>
    <tr><th colspan="2">Position</th><th>Kämpfer</th></tr>
    <tr><th>Situation</th><th>Wert</th><th>Wirkung</th></tr>
  </thead>
  <tbody>
    <tr><td rowspan="2">Erhöht</td><td>+4</td><td><strong>Vorteil</strong></td></tr>
    <tr><td>+2</td><td><a href="#beispiel">Beispiel</a></td></tr>
  </tbody>
</table>
~~~

Innerhalb der HTML-Tabelle nutze HTML für Formatierung und Verweise, zum Beispiel `<strong>Text</strong>`, `<br>` und `<a href="ziel.md#anker">Text</a>`. Die Linkprüfung kontrolliert relative HTML-Dateilinks wie Markdown-Dateilinks. Reine `#anker` benötigen ein im PDF vorhandenes Ziel, beispielsweise eine Pandoc-Überschriften-ID. Eindeutig aufgelöste Einzelregeln werden beim PDF-Build zu internen Sprüngen; andere rohe HTML-Anker und relative Dateilinks behalten ihr bisheriges Verhalten. Markdown-Syntax und Obsidian-Wikilinks innerhalb von HTML-Zellen werden nicht als PDF-Formatierung oder PDF-Link zugesichert. HTML-Beispiele in Codeblöcken bleiben Beispiele. Beliebiges CSS oder JavaScript wird im PDF nicht unterstützt.

Das PDF verwendet A4. Tabellen können über Seiten umbrechen und ihre Kopfzeile wiederholen; sie erhalten bei Bedarf bis auf ungefähr 1 cm Seitenrand Platz. Tabellen mit den Spalten `Waffenname`, `TP`, `RW`, `WM`, `Härte` und `Eigenschaften` bekommen automatisch breitere Textspalten. Sehr breite Tabellen oder einzelne extrem lange Inhalte sollten nach der PDF-Erstellung weiterhin visuell geprüft werden.

Regelboxen, Beispiele und Hinweise verwenden eine klare Zwischenüberschrift:

~~~markdown
## Regelbox: Schwierige Probe

Der Regeltext.

## Beispiel: Eine Probe am Spieltisch

Die Anwendung im Spiel.
~~~

Formeln stehen allein und erläutern unmittelbar darunter ihre Variablen:

~~~markdown
Ergebnis = 1W20 + Fertigkeitswert
~~~

Lege Bilder nur an, wenn sie einen Regelinhalt erklären, in vault/images/ ab und verwende einen relativen Link. Ohne Bildaussage gehört kein Platzhalter ins Regelbuch.

Auf eine fettgedruckte Bezeichnung kann direkt eine Aufzählung folgen. Der PDF-Build ergänzt für die Ausgabe den erforderlichen Abstand und erkennt diese in Obsidian übliche Schreibweise ebenfalls als Liste:

~~~markdown
**Talente:**
- Alchymie: Beschreibung
- Magiekunde: Beschreibung
~~~

## Bewusste Absatzabstände

Eine Leerzeile trennt zwei normale Absätze. Zusätzliche Leerzeilen innerhalb desselben Abschnitts sind erlaubt und haben Bedeutung: Der PDF-Build erhält jede weitere Leerzeile als zusätzlichen sichtbaren Abstand. So lassen sich eng zusammenhängende Regelabsätze bewusst von einem neuen Gedankengang absetzen, ohne Sonderformatierung einzufügen.

~~~markdown
Erster Absatz mit einer Regel.


Zweiter Absatz mit bewusst größerem Abstand im PDF.
~~~

Diese Abstände bleiben Teil der Markdown-Quelle; sie werden weder beim PDF-Build noch durch Validierungswerkzeuge entfernt. Innerhalb von Codeblöcken bleiben Leerzeilen immer unverändert und sind keine Layout-Anweisung.

## PDF-Seitenumbruch

Für einen gezielten Seitenumbruch setze den folgenden Kommentar als eigene Zeile zwischen zwei Absätze:

~~~markdown
Text vor dem Umbruch.

<!-- pdf-pagebreak -->

## Überschrift auf der neuen Seite
~~~

Der Kommentar ist in der Obsidian-Leseansicht unsichtbar und erzeugt nur im PDF einen festen Seitenumbruch. Setze ihn außerhalb von Tabellen und Codeblöcken. In einer Kapiteldatei unter `vault/book/chapters/` kann er zwischen zwei `![[...]]`-Einbindungen stehen; dann beginnt die nächste eingebundene Notiz auf einer neuen Seite. Hauptkapitel beginnen bereits automatisch auf einer neuen Seite; dort ist die Markierung nicht nötig. Nach größeren Textänderungen sollten manuelle Umbrüche erneut überprüft werden.

## Gesundheitssegmenttabellen

Die Segmenttabellen in [Gesundheit](../vault/rules/05_Gesundheit.md) verwenden in ihren Kopfzellen semantische HTML-Spans. Sie bleiben normale Markdown-Tabellen; nur die Bezeichnungen der farbigen Bereiche erhalten eine Klasse:

~~~markdown
| Segment | <span class="health-segment--critical">1.</span> | <span class="health-segment--warning">5.</span> | <span class="health-segment--safe">7.+8. Wundfreisegment</span> |
| --- | --- | --- | --- |
~~~

- `health-segment--critical` kennzeichnet die kritischen Segmente 1 bis 4 und wird in `#f89883` dargestellt.
- `health-segment--warning` kennzeichnet die Segmente 5 und 6 und wird in `#fffea1` dargestellt.
- `health-segment--safe` kennzeichnet das wundfreie Segment 7.+8. und wird in `#80fa99` dargestellt.

Die Legende bei der Tabelle bleibt verpflichtend: Die Bedeutung der Bereiche muss auch ohne Farbe lesbar sein. Pflege die Werte weiter direkt als Tabellenzellen und erstelle weder eine Bildkopie noch eine gesonderte PDF-Quelle.

Docsify lädt die Darstellung automatisch aus `vault/styles/health-segment-tables.css`. Im Obsidian-Vault ist das Snippet bereits über `vault/.obsidian/appearance.json` aktiviert; nach einem frischen Klon genügt es, den Ordner `vault/` zu öffnen. Der PDF-Build wertet dieselben Klassen automatisch aus.

## Gemeinsame Obsidian-Konfiguration

Der Obsidian-Vault ist der Ordner `vault/`. Für alle gemeinsam versioniert werden nur zwei Obsidian-Dateien:

- `vault/.obsidian/appearance.json` aktiviert die gemeinsame Darstellung.
- `vault/.obsidian/snippets/health-segment-tables.css` definiert sie.

Arbeitsbereiche, zuletzt geöffnete Dateien, Graphansichten, persönliche Tastenkürzel und lokale Kern-Plugin-Einstellungen bleiben bewusst lokal und sind in `.gitignore` ausgeschlossen. Ergänze eine weitere Datei unter `vault/.obsidian/` nur dann als Ausnahme in `.gitignore`, wenn sie für jede Person beim Lesen oder Pflegen des Regelwerks zwingend benötigt wird.

## Überschriften zitieren

Eine Fundstelle besteht aus der stabilen Notiz-ID und einer Überschrift, zum Beispiel:

~~~text
rule.kampf.nahkampf · ## Angriff
~~~

Die Hauptüberschrift (#) benennt die Notiz. Unterabschnitte beginnen mit ##; sie sind die feinste zitierbare Ebene im automatischen RAG-Export. Vermeide mehrere verschiedene Regelthemen in einem einzelnen ##-Abschnitt.

## Verweise und Navigation

Reine Navigationslisten für Obsidian und Docsify können im PDF ausgeblendet werden. Setze dazu eigene Kommentarzeilen direkt vor und hinter die Liste:

~~~markdown
<!-- pdf-exclude:start -->

- [Kampf](Kampf.md)
- [Waffen](Waffen.md)

<!-- pdf-exclude:end -->
~~~

Die Links bleiben im Vault sichtbar. Im PDF entfällt ausschließlich der markierte Bereich; normale Links und Listen bleiben erhalten. Verwende die Marker nur für Navigation und schließe jeden Bereich vollständig ab.

Für die Leseransicht bleiben relative Markdown-Links der Standard:

~~~markdown
[Nahkampf](../06_Kampf/01_Nahkampf.md)
~~~

Obsidian-Wikilinks sind weiterhin für die Vault-Navigation zulässig:

~~~markdown
[[rules/06_Kampf/01_Nahkampf|Nahkampf]]
~~~

Prüfe nach Änderungen stets mit:

~~~powershell
npm run validate:links
npm run validate:orphans
~~~

Die Inhaltsseiten und die Sidebar sind die Navigation für Obsidian und Docsify. Der PDF-Baum wird dort bewusst nicht verlinkt.

## PDF-Buchstruktur

book.yaml enthält nur Build-Einstellungen. Die Reihenfolge des Buchs steht ausschließlich in vault/book/index.md und seinen untergeordneten Dateien:

~~~markdown
![[chapters/06-kampf]]
~~~

In diesem PDF-Baum bedeutet ![[...]]: Diese Datei an dieser Stelle in das Buch einfügen. Ein normaler Wikilink [[...]] und ein Markdown-Link bleiben reine Querverweise und fügen keinen Text ein. Eine Notiz darf im Buch nur einmal eingebunden sein; fehlende Ziele, Schleifen und doppelte Einbindungen brechen den Build verständlich ab.

Die PDF-Erzeugung und die spätere Suche nutzen dieselben Metadaten. Vor dem ersten lokalen PDF-Build installiere die festgelegten Node-Abhängigkeiten mit `npm ci` (zusätzlich zu Pandoc und Typst):

~~~powershell
npm run book:resolve
npm run pdf
npm run rag:export
~~~

Das PDF liegt danach unter build/Nenneke.pdf, der providerneutrale Such-Export unter build/rag/rulebook.jsonl. Beide Dateien sind erzeugte Artefakte und werden nicht eingecheckt.

Eindeutig zugeordnete Einzelregeln erhalten im PDF einen Tooltip mit ihrem Markdown-Regeltext. Das betrifft insbesondere Waffeneigenschaften, einzelne Manöver und eindeutig identifizierbare Vorteile. Für automatisch aus dem Sheet erzeugte Waffentabellen entstehen passende Links bereits im Prüf-Pull-Request; unbekannte Eigenschaften stehen unverändert in der Tabelle und im PR-Kommentar. Änderungen am Regeltext werden beim nächsten PDF-Build übernommen. `build/tooltip-report.json` nennt nicht eindeutig aufgelöste Regelverweise; der GitHub-PDF-Build stellt diesen Bericht als Artefakt bereit. Große Kapitel und nicht eindeutig zuordenbare Gruppen erhalten keinen Tooltip.

Auch für eine einzelne Vorteilszeile kann der Tooltip Voraussetzungen und Regeltext anzeigen, wenn der Linktext die Zeile im Zielabschnitt eindeutig bezeichnet. Das gilt ebenfalls für Kampfstile und übernatürliche Vorteile. In Notizen mit mehreren allgemeinen Vorteilen wird bei eindeutigem Namen nur der jeweilige Abschnitt angezeigt. Allgemeine Gruppenverweise bleiben als solche erhalten.

Die Anzeige und die Sprungfunktion des Prototyps wurden in Foxit bestätigt. Andere PDF-Programme, insbesondere Browser- und Mobilansichten ohne Mauszeiger, können Tooltips anders oder gar nicht anzeigen; diese wurden nicht geprüft. Der anklickbare Verweis ist der Zugang zum Regeltext, wenn kein Tooltip angezeigt wird.

Jede Datei unter vault/book/chapters/ markiert ein Hauptkapitel. Der PDF-Build beginnt dessen erste eingebundene Regelnotiz automatisch auf einer neuen Seite; die Kapiteldatei selbst benötigt deshalb keine Überschrift.

Die generierten Waffentabellen werden über `vault/book/anhang-waffentabellen.md` einmalig als PDF-Anhang nach den regulären Kapiteln eingebunden. Die Waffenregeln und Waffeneigenschaften bleiben im Kampfkapitel. Der Sheet-Sync pflegt weiterhin die bestehende Datei `Waffen_nach_Talent.md`.

## Designprinzipien im PDF

In Kapitelnotizen begrenzen `<!-- pdf-design:start -->` und `<!-- pdf-design:end -->` den Abschnitt mit den Designprinzipien. Ergänze weitere Designgedanken innerhalb dieser beiden Kommentare; Regeltext danach gehört außerhalb. In Obsidian bleiben die Kommentare unsichtbar und die vorhandenen Überschriften erhalten. Im PDF sammelt der Build die Abschnitte nach Kapiteln geordnet in einem Anhang. Die allgemeine Einleitung zum Regeldesign bleibt am Anfang. Pro Datei ist höchstens ein solcher Bereich erlaubt; unvollständige Markierungen brechen den PDF-Build ab.

## Zauber und Liturgien für die PDF auswählen

Die PDF enthält zunächst keine einzelnen Zauber oder Liturgien. Für jede gewünschte Ergänzung öffne vault/book/auswahl-magie/index.md und füge dort eine eigene ![[...]]-Zeile mit dem Pfad der bestehenden Regelnotiz ein. Diese Liste ist die einzige Auswahlstelle: Die Originaldatei bleibt unter vault/rules/ und erscheint dadurch weiterhin vollständig in Obsidian und Docsify.

Nach einer Änderung prüfst du die Auswahl mit npm run book:resolve und erzeugst das Buch mit npm run pdf.
