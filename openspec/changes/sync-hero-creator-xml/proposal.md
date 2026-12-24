## Why

Das Regelwerk und die Datenbank der Heldensoftware werden bisher getrennt gepflegt. Änderungen an Vorteilen, Fertigkeiten, Talenten, Waffen und Manövern können dadurch unbemerkt auseinanderlaufen.

## What Changes

- Die bereitgestellte XML wird als verbindliche Heldensoftware-Datei im Repository versioniert; bestehende Software-Einstellungen, Skripte und nicht vom Regelwerk verwaltete Daten bleiben erhalten.
- Ein erstmaliger Grundabgleich und ein wiederholbarer Vergleich erkennen bekannte Abweichungen sowie nicht eindeutig zuordenbare oder nicht unterstützte Inhalte.
- Ein Workflow auf `main` prüft Regeländerungen, erstellt bei Bedarf mit DeepSeek unterstützte, überprüfbare XML-Vorschläge und stellt diese in einem Prüf-Pull-Request bereit. Änderungen werden erst nach menschlicher Prüfung übernommen.
- Nach einer Änderung der XML auf `main` wird die versionierte Datei in denselben Nextcloud-Ordner wie das PDF hochgeladen. Die PDF-Veröffentlichung bleibt unabhängig vom XML-Abgleich.
- Wo für eine zuverlässige Zuordnung nötig, werden stabile Regelkennungen und gezielte Strukturergänzungen im Markdown eingeführt, ohne die bestehende Buchreihenfolge oder Links zu verändern.
- Einrichtung, Grenzen, Ausgangsabweichungen, Fehlerbehandlung und Bedienung werden dokumentiert.

## Capabilities

### New Capabilities

- `hero-creator-xml-sync`: Versionierte Heldensoftware-XML, nachvollziehbarer Regelabgleich mit Prüf-PR und Veröffentlichung nach Nextcloud.

### Modified Capabilities

Keine.

## Impact

Neue XML und Zuordnungsdaten im Repository; Vergleichs- und Prüfskripte in `scripts/`; GitHub Actions für Prüfung, PR und Nextcloud; Dokumentation in `docs/`. Zielsoftware sind die aktuelle Desktopversion von Sephrasto und die Web-App unter https://sephrasto.de; deren tatsächliche Unterstützung der vorliegenden XML und Plugins ist bei der Umsetzung zu prüfen. Bei Bedarf erhalten betroffene Vorteile, Fertigkeiten, Talente, Waffen, übernatürliche Talente und Manöver im Vault stabile Kennungen oder Strukturmerkmale; bestehende Navigation und PDF-Einbindung bleiben erhalten.

## Validation Impact

XML-Erhaltung und -Validierung, repräsentative Abgleich- und Fehlerfälle sowie Workflow-Logik prüfen; bei Markdown-Änderungen Links und Metadaten prüfen. Ein vollständiger PDF-Build erfolgt beim Merge auf `main`.
