## 1. Bestandsaufnahme und Verweise

- [x] 1.1 Fehlende fachliche Voraussetzungen und bestehende Tooltip-Lücken im Vault erfassen; unsichere Fälle dokumentieren.
- [x] 1.2 Eindeutige Verweise und bei Bedarf kompatible Zielanker ergänzen, ohne Regelmechaniken zu ändern.

## 2. Tooltip-Zuordnung

- [x] 2.1 Tabellenzeilen unabhängig von Gruppenanker-Präfixen und mit eindeutigen Linklabels auflösen.
- [x] 2.2 Weitere eindeutig abgrenzbare Einzelregeln in Notizen unterstützen und fehlerhafte Zuordnungen ausschließen.
- [x] 2.3 Gezielt realistische und mehrdeutige Zuordnungen testen und Dokumentation ergänzen.

## 3. Validierung und Übergabe

- [x] 3.1 `npm run validate:links`, geeignete Regelbuch- und Skripttests und strenge OpenSpec-Validierung ausführen; Orphan-Prüfung bei neuen oder verschobenen Vault-Dateien.
- [x] 3.2 Docsify-Darstellung unverändert; vollständigen PDF-Build dem Main-Merge überlassen.
- [x] 3.3 Diff prüfen und ausschließlich Aufgabenänderungen automatisch committen.
