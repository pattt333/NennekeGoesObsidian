## 1. Machbarkeit und Bestandsaufnahme

- [x] 1.1 Verweis- und Zieltypen im PDF-Buch erfassen, insbesondere Einzelregeln, Vorteilstabellen, Kapitel und Waffeneigenschaften.
- [x] 1.2 Ein kleines PDF mit langen Regeltexten, Tabellen und anklickbaren Verweisen erstellen; die Anzeige in Foxit prüfen und die nicht geprüfte Browser- und Touch-Unterstützung dokumentieren.
- [x] 1.3 Auf Basis des Prototyps eine Technik auswählen; bei mangelnder technischer Machbarkeit die Abweichung vor der Implementierung klären.

## 2. Zuordnung und PDF-Erstellung

- [x] 2.1 Einzelregeln aus Markdown und ihren Ankern einschließlich mehrerer Absätze und eindeutiger Tabellenzeilen ermitteln; große Kapitel und Navigation ausschließen.
- [x] 2.2 Waffeneigenschaften aus generierten Sheet-Tabellen deterministisch den bestehenden Einzelregeln zuordnen und fehlende oder mehrdeutige Zuordnungen melden.
- [x] 2.2a Die Links bereits beim Sheet-Synchronisierungslauf im Markdown des Prüf-PR erzeugen; unbekannte Namen und Parameter unverfälscht erhalten und im Prüfbericht melden.
- [x] 2.3 Bei Bedarf stabile Einzelanker ergänzen und vorhandene Links und Anker kompatibel halten.
- [x] 2.4 Vollständige Regeltexte im PDF als Tooltips ausgeben, bestehende Verweise funktionsfähig halten und unvollständige oder unsichere Fälle mit Quellkontext melden.
- [x] 2.5 Notwendige Abhängigkeiten und den bestehenden Release-Build einschließlich Nextcloud-Veröffentlichung integrieren.

## 3. Dokumentation und Prüfung

- [x] 3.1 Pflege eindeutiger Ziele, Diagnose und tatsächlich beobachtete Viewer-Unterstützung einschließlich Touch und langer Texte dokumentieren.
- [x] 3.2 Gezielte Tests für Regelgrenzen, Tabellen, Waffeneigenschaften, Mehrdeutigkeiten, Links und Ausschlüsse ausführen; Beispiel-PDF und anklickbare Verweise in verfügbaren Viewern prüfen.
- [x] 3.3 Bei Markdown- oder Linkänderungen `npm run validate:links` ausführen; bei neuen oder verschobenen Vault-Dateien zusätzlich `npm run validate:orphans`.
- [x] 3.4 Docsify-Darstellung und Navigation unverändert; vollständigen PDF-Build dem Merge auf main überlassen.
- [x] 3.5 OpenSpec streng validieren, den auf die Aufgabe begrenzten Diff prüfen und nach bestandenen Prüfungen automatisch committen.
