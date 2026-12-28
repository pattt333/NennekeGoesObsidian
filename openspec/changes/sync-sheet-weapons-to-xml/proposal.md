## Why

Das Google Sheet ist die maßgebliche Quelle der Waffenprofile. Der bisherige XML-Abgleich nutzt die daraus erzeugten Markdown-Tabellen und übernimmt Waffeneigenschaften nicht unmittelbar; dadurch können Sheet und Heldensoftware auseinanderlaufen.

## What Changes

- Den bestehenden Waffen-Sync um einen geprüften, versionierten Snapshot der benötigten Werte aus Spalten A–I erweitern; Spalte I liefert die Waffeneigenschaften. Spalte BY wird nicht eingelesen.
- Den XML-Waffenabgleich auf diesen Stand umstellen: vorhandene, eindeutig zugeordnete Waffen anhand ihrer unterstützten Werte und Eigenschaften vergleichen und überprüfbare Änderungsvorschläge erzeugen.
- Einträge ohne eindeutige oder sichere Zuordnung und nicht übertragbare Werte im Prüfbericht sichtbar machen, ohne Daten zu erfinden oder andere Einträge zu blockieren.
- Den bestehenden XML-Prüf-PR und den anschließenden Nextcloud-Upload nach Merge beibehalten; übrige XML-Regeltypen und ihre Verarbeitung unverändert lassen.

## Capabilities

### New Capabilities

- `sheet-weapon-xml-sync`: Geprüfte Waffendaten aus dem Sheet mit vorhandenen XML-Waffen abgleichen und Änderungen zur Prüfung vorschlagen.

### Modified Capabilities

Keine; die bestehenden Sync-Spezifikationen liegen aktuell als offene Changes vor.

## Impact

Der Change baut auf `sync-weapon-tables-from-sheets` und dem bestehenden Change `sync-hero-creator-xml` auf. Betroffen sind Sheet-Sync, XML-Abgleich, Tests, gegebenenfalls GitHub Actions, versionierte Integrationsdaten und die zugehörige Dokumentation. Keine Änderung an Vault-Navigation, Wikilinks oder PDF-Struktur ist vorgesehen.

## Validation Impact

Sheet-Snapshot, eindeutige und mehrdeutige Zuordnungen, Eigenschaften, unterstützte Waffenwerte, XML-Erhaltung und PR-Verhalten mit repräsentativen Daten prüfen. PDF-Build wie vereinbart nach Merge auf `main`; keine E2E-Tests.
