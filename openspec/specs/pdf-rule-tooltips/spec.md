## Purpose

Eindeutig zugeordnete Einzelregeln im PDF mit anklickbaren Tooltips unmittelbar zugänglich machen.

## Requirements

### Requirement: Einzelregeln im PDF direkt lesbar machen
Der PDF-Build SHALL für eindeutig zuordenbare interne Verweise auf Einzelregeln einen Tooltip mit dem vollständigen zugehörigen Regeltext erzeugen, soweit dieser technisch zuverlässig dargestellt werden kann. Der Text SHALL aus der für denselben Build verwendeten Markdown-Quelle stammen.

#### Scenario: Mehrteilige Regel
- **WHEN** ein PDF-Verweis eindeutig auf ein Manöver mit mehreren Regelabsätzen zeigt
- **THEN** enthält der Tooltip alle zu dieser Einzelregel gehörenden Absätze und keine benachbarte Regel

#### Scenario: Regeltext aktualisiert
- **WHEN** der Markdown-Regeltext geändert und das PDF neu erzeugt wird
- **THEN** verwendet der Tooltip den aktualisierten Text ohne separat gepflegte Textkopie

### Requirement: Reguläre Links und Kapitelverweise erhalten
Das PDF SHALL bestehende interne Sprungziele und externe Links benutzbar halten. Große Kapitelziele und reine Navigationslinks SHALL nicht als Einzelregeln mit Regeltext-Tooltip behandelt werden.

#### Scenario: Verweis auf Kapitel
- **WHEN** ein Link auf ein ganzes großes Kapitel zeigt
- **THEN** bleibt der Kapitelverweis ohne Einzelregel-Tooltip nutzbar

#### Scenario: Verweis auf Einzelregel
- **WHEN** ein unterstützter PDF-Viewer einen Tooltip zu einem Regelverweis anzeigt
- **THEN** bleibt der Verweis zur vollständigen Regel anklickbar

### Requirement: Waffeneigenschaften eindeutig zuordnen
Der Build SHALL Eigenschaftsnamen aus den erzeugten Waffentabellen anhand eindeutiger Zuordnung mit bestehenden Markdown-Definitionen verbinden und passende Tooltips erzeugen. Das Google Sheet SHALL Quelle der Waffentabellen bleiben.

#### Scenario: Bekannte Waffeneigenschaft
- **WHEN** eine Waffentabelle eine eindeutig bekannte Eigenschaft enthält
- **THEN** wird deren vollständige Markdown-Definition als Tooltip angeboten

#### Scenario: Unbekannte Eigenschaft
- **WHEN** sich eine Eigenschaft nicht eindeutig zuordnen lässt
- **THEN** bleibt die Waffe in der Tabelle und der Fall wird zur Prüfung gemeldet

#### Scenario: Sheet-Synchronisierung erstellt einen Prüf-PR
- **WHEN** eine Waffeneigenschaft eindeutig einer Markdown-Definition zugeordnet werden kann
- **THEN** enthält das erzeugte Markdown einen Link auf diese Definition und bewahrt den angezeigten Namen einschließlich Parametern

#### Scenario: Sheet-Eigenschaft ist nicht zuordenbar
- **WHEN** eine Eigenschaft nicht eindeutig zugeordnet werden kann
- **THEN** bleibt sie im erzeugten Markdown unverändert lesbar und wird im Prüfbericht des PR gemeldet

### Requirement: Unsichere Zuordnungen melden
Der Build SHALL fehlende, mehrdeutige oder nicht zuverlässig vollständig darstellbare Tooltip-Ziele mit ausreichendem Kontext melden und SHALL keine erfundenen oder irreführend unvollständigen Regeltexte ausgeben. Bereits vorhandene Links SHALL erhalten bleiben.

#### Scenario: Gemeinsamer Anker für Vorteile
- **WHEN** ein Verweis eine Vorteilsgruppe bezeichnet und keine einzelne Tabellenzeile eindeutig zugeordnet werden kann
- **THEN** wird kein einzelner Vorteil behauptet und der Verweis im Bericht aufgeführt

### Requirement: Viewer-Unterstützung dokumentieren
Die Dokumentation SHALL die beobachtete Unterstützung für Hover und die verfügbaren Touchgeräte sowie die Grenzen langer Texte beschreiben und auf den Sprung zum Original als Rückfall hinweisen.

#### Scenario: Viewer ohne Hover
- **WHEN** ein verwendeter Viewer keinen Tooltip anzeigen kann
- **THEN** erläutert die Dokumentation den verfügbaren Weg zum Originalregeltext und verspricht keine identische Bedienung

### Requirement: Einzelne Tabellenregeln und Notizen zuverlässig auflösen
Der PDF-Build SHALL eindeutig referenzierte Einzelregeln aus strukturierten Vorteilstabellen oder Einzelnotizen mit ihrem vollständigen zugehörigen Text als Tooltip anbieten, unabhängig von der Namenskonvention des vorhandenen Gruppenankers.

#### Scenario: Vorteilszeile in einem Kampfstil
- **WHEN** ein Verweis eindeutig eine einzelne Vorteilszeile innerhalb eines Kampfstilabschnitts bezeichnet
- **THEN** enthält der Tooltip die zugehörige Zeile und ihre Voraussetzungen und der Link bleibt anklickbar

#### Scenario: Reine Gruppenreferenz
- **WHEN** ein Verweis eine Gruppe und keine einzelne Zeile bezeichnet
- **THEN** bleibt er ohne irreführenden Einzelregel-Tooltip erhalten
