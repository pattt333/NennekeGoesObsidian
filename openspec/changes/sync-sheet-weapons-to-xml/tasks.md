## 1. Gemeinsamer Sheet-Stand

- [ ] 1.1 Struktur und Identität des versionierten A–I-Snapshots festlegen; keine Daten aus BY lesen.
- [ ] 1.2 Sheet-Sync so erweitern, dass Snapshot, Markdown und Prüfbericht aus demselben Abruf entstehen und gemeinsam im Prüf-PR erscheinen.
- [ ] 1.3 Einzel- und Gesamtfehler behandeln, ohne den letzten freigegebenen Snapshot unbemerkt zu leeren.

## 2. XML-Abgleich

- [ ] 2.1 Waffen anhand von Name, Talent und Varianten sowie nötigenfalls versionierten Zuordnungen eindeutig abgleichen; fehlende und mehrdeutige Zuordnungen melden.
- [ ] 2.2 Unterstützte Waffenwerte und Eigenschaften aus Spalte I deterministisch vergleichen und im XML-Vorschlag aktualisieren; andere Felder und übrige Regeltypen erhalten.
- [ ] 2.3 Neue, entfernte oder nicht sicher übertragbare Einträge im Bericht zur Prüfung aufführen und bestehende XML-Daten erhalten.
- [ ] 2.4 Bestehenden XML-Prüf-PR, Fehlerbericht und Nextcloud-Upload nach Merge für den geprüften Snapshot sicherstellen.
- [ ] 2.5 Datenfluss, Zuordnungen, Grenzen und Umgang mit Fehlern dokumentieren.

## 3. Prüfung

- [ ] 3.1 Snapshot und XML-Abgleich mit Varianten, Eigenschaften einschließlich leerer Werte und XML-Sonderzeichen, nicht übersetzbaren Werten und fehlerhaften Quellen testen.
- [ ] 3.2 Prüfen, dass andere XML-Daten und Regeltypen erhalten bleiben, kein BY-Text übernommen wird und keine KI-Umschreibung der Waffeneigenschaften erfolgt.
- [ ] 3.3 XML-Tests und lokale Prüfungen der Workflow-Entscheidungen ausführen; OpenSpec strikt validieren. PDF-Build nach Merge auf `main`.
