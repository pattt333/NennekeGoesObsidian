## Why

Das Google Sheet ist die maßgebliche Quelle der Waffenprofile. Der bisherige XML-Abgleich nutzt die daraus erzeugten Markdown-Tabellen und übernimmt Waffeneigenschaften nicht unmittelbar; dadurch können Sheet und Heldensoftware auseinanderlaufen.

## What Changes

- Den bestehenden Waffen-Sync um einen geprüften, versionierten Snapshot aus A–I und BZ erweitern; I liefert die Waffeneigenschaften und BZ die Fertigkeit. Spalte BY wird nicht eingelesen.
- Den XML-Waffenbestand vollständig an den geprüften Sheet-Stand anpassen: jedes Sheet-Profil übernehmen, fehlende Waffen anlegen und nicht mehr zugeordnete XML-Waffen im Prüf-PR entfernen.
- Mehrdeutige Zuordnungen und nicht sicher übertragbare Werte im Prüfbericht sichtbar machen; bei unvollständiger Quelle keine nicht belegbaren Löschungen vornehmen.
- Die 17 Profile mit allgemeinen oder mehreren Fertigkeiten vorerst vom XML-Abgleich ausnehmen. Leere TP bedeuten keinen Schaden; neue Waffen erhalten keine Kampfstile.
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
