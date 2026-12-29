## Purpose

HTML-Tabellen mit verbundenen Zellen aus Vault-Markdown im PDF darstellen.

## Requirements

### Requirement: HTML-Tabellen im PDF
Der PDF-Build SHALL HTML-Tabellen aus Markdown außerhalb von Codeblöcken als Tabellen darstellen und `colspan` und `rowspan` erhalten. Der Vault-Inhalt SHALL unverändert bleiben.

#### Scenario: Verbundene Zellen
- **WHEN** eine HTML-Tabelle Zellen über mehrere Spalten oder Zeilen verbindet
- **THEN** erscheinen diese Zellen im PDF entsprechend verbunden

#### Scenario: Beispiel im Codeblock
- **WHEN** HTML-Tabellensyntax in einem Markdown-Codeblock steht
- **THEN** wird sie nicht in eine PDF-Tabelle umgewandelt

### Requirement: Tabellenlinks und Formatierung
Der PDF-Build SHALL HTML-Links und grundlegende HTML-Textformatierung in Tabellen erhalten. Die Linkvalidierung SHALL relative HTML-Links in Tabellen auf erreichbare Vault-Dateien prüfen; bestehende Semantik relativer PDF-Links bleibt bestehen.

#### Scenario: Interner Anker und externer Link
- **WHEN** eine Zelle auf einen vorhandenen PDF-Anker oder eine externe URL verweist
- **THEN** bleibt der Link mit seinem Ziel im PDF vorhanden

#### Scenario: Fehlende relative Datei
- **WHEN** eine HTML-Tabellenzelle auf eine nicht vorhandene relative Vault-Datei verweist
- **THEN** meldet die Linkvalidierung das fehlende Ziel

### Requirement: Lesbare mehrseitige Tabellen
Der PDF-Build SHALL lange importierte HTML-Tabellen über Seiten umbrechen und Kopfzeilen wiederholen, soweit diese mit HTML-Tabellenkopf ausgezeichnet sind.

#### Scenario: Mehrseitige Tabelle
- **WHEN** eine HTML-Tabelle mit `thead` länger als eine PDF-Seite ist
- **THEN** werden ihre Zeilen auf Folgeseiten fortgesetzt und der Tabellenkopf wiederholt
