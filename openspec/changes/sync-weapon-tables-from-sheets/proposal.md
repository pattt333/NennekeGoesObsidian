## Why

Das Google Sheet ist die verbindliche Quelle für Waffenprofile. Die Pflege paralleler Waffentabellen im Vault führt zu Abweichungen und doppelter Arbeit.

## What Changes

- Das Tabellenblatt „Gegenstände“ wird automatisiert ausschließlich über die Spalten A bis I gelesen; angezeigte Formelergebnisse liefern die Waffendaten.
- Markdown-Waffentabellen werden nach Talentgruppe erzeugt und im Repository versioniert. Es gibt eine Tabelle je Talentgruppe, ohne zusätzliche Einteilung nach Fertigkeiten. Namen einschließlich der vom Nutzer gepflegten Crew-Zusätze stammen unverändert aus dem Sheet.
- Ein Sync erstellt bei Änderungen einen Prüf-PR. Einzelne nicht übernommene Waffen werden mit Zeilennummer und Grund im PR kommentiert, ohne die übrigen Ergebnisse zu blockieren.
- Nach Merge verwendet der bestehende PDF-Build den eingecheckten Markdown-Stand. Am Anfang des Waffenkapitels weist ein Text auf die automatische Erzeugung aus dem Sheet hin.
- Navigation, bestehende Regelverweise und PDF-Einbindung werden an die neue Talentstruktur angepasst; der Zugriff und Betrieb des Syncs werden dokumentiert.

## Capabilities

### New Capabilities

- `sheet-weapon-sync`: Google-Sheet-Waffenprofile in geprüfte, versionierte Markdown-Tabellen je Talentgruppe überführen.

### Modified Capabilities

Keine.

## Impact

Waffen-Notizen und Navigation im Vault, Buch-Includes, Generierungsskript, unabhängiger GitHub-Actions-Sync und Dokumentation. Der vorhandene PDF-Release baut weiterhin aus Markdown; der Sephrasto-XML-Abgleich kann nach dem Merge die geänderten Regelnotizen prüfen.

## Validation Impact

Repräsentative Eingaben A–I und Einzelfehler, Markdown-Ausgabe, bestehende Links und Buchstruktur sowie Sync- und PR-Entscheidungen lokal prüfen. PDF-Build wie vereinbart beim Merge auf `main`; keine E2E-Tests.
