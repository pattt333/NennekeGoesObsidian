## 1. Quelle und Generierung

- [x] 1.1 Tabellenblatt „Gegenstände“, Kopfzeilen und Talentgruppen in A–I inventarisieren; wiederkehrende Gruppenvarianten und die benötigten Ausgabefelder dokumentieren.
- [x] 1.2 Lesenden, konfigurierbaren Sheet-Zugriff und konsistenten Snapshot für A–I implementieren; Namen unverändert übernehmen und keine Spalten außerhalb A–I für Profile lesen.
- [x] 1.3 Deterministischen Generator für eine Markdown-Tabelle je Talentgruppe implementieren; Waffenwerte, K, Ladezeit und Modifikatoren vollständig abbilden.
- [x] 1.4 Sondergruppen, mehrfache Namen, unbekannte Eigenschaften, Aliaszuordnung und Einzelfehler mit Zeilennummern und Gründen behandeln; keine stillschweigenden Auslassungen.

## 2. Vault und PDF

- [x] 2.1 Waffen-Notizen auf Talenttabellen umstellen und den Hinweis auf die automatische Quelle an den Anfang des Waffenkapitels setzen.
- [x] 2.2 Bestehende Pfade, Regel-IDs und Anker inventarisieren und bei Bedarf auf die neuen Talentnoten verweisen; Navigation, Index und Buch-Includes ohne doppelte PDF-Tabellen aktualisieren.
- [x] 2.3 XML-Waffenabgleich an die neue Talentstruktur anbinden oder nicht unterstützte Fälle ausdrücklich als offen melden.

## 3. Sync-Workflow

- [x] 3.1 Manuellen und zeitgesteuerten GitHub-Sync mit lesendem Zugang und isoliertem Prüf-PR implementieren; vorhandene menschliche Änderungen schützen.
- [x] 3.2 Alle nicht übernommenen Waffen mit Namen, Sheet-Zeilennummer und Grund im PR kommentieren, nötigenfalls auf mehrere Kommentare verteilt; auch bei unveränderten Tabellen einen Prüf-PR ermöglichen.
- [x] 3.3 Nicht erreichbare, leere oder insgesamt unbrauchbare Quelle behandeln, ohne vorhandene Tabellen zu überschreiben oder den unabhängigen PDF-Workflow zu blockieren.
- [x] 3.4 Einrichtung, Zeitplan, Sheet-Zugriff, Überprüfung des PRs und Fehlerbehandlung dokumentieren.

## 4. Prüfung

- [x] 4.1 Generator mit A–I-Beispielen, Crew-Namen aus dem Sheet, Formelergebnissen, Ladezeit, Talentvarianten, doppelten Namen, unbekannten Eigenschaften und fehlerhaften Einzelzeilen prüfen.
- [x] 4.2 PR-Kommentare vollständig und ohne externe Schreibvorgänge prüfen; fehlerhafte Gesamtquelle, unveränderte Ausgabe und wiederholten Sync prüfen.
- [x] 4.3 `npm run validate:links`, `npm run validate:metadata`, `npm run validate:orphans`, `npm run rulebook:test` und Buchauflösung ausführen; Navigation gezielt prüfen.
- [x] 4.4 OpenSpec strikt validieren; den PDF-Build wie vereinbart beim Merge auf `main` ausführen lassen.
