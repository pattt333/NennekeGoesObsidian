## 1. Quelle und Generierung

- [ ] 1.1 Tabellenblatt „Gegenstände“, Kopfzeilen und Talentgruppen in A–I inventarisieren; wiederkehrende Gruppenvarianten und die benötigten Ausgabefelder dokumentieren.
- [ ] 1.2 Lesenden, konfigurierbaren Sheet-Zugriff und konsistenten Snapshot für A–I implementieren; Namen unverändert übernehmen und keine Spalten außerhalb A–I für Profile lesen.
- [ ] 1.3 Deterministischen Generator für eine Markdown-Tabelle je Talentgruppe implementieren; Waffenwerte, K, Ladezeit und Modifikatoren vollständig abbilden.
- [ ] 1.4 Sondergruppen, mehrfache Namen, unbekannte Eigenschaften, Aliaszuordnung und Einzelfehler mit Zeilennummern und Gründen behandeln; keine stillschweigenden Auslassungen.

## 2. Vault und PDF

- [ ] 2.1 Waffen-Notizen auf Talenttabellen umstellen und den Hinweis auf die automatische Quelle an den Anfang des Waffenkapitels setzen.
- [ ] 2.2 Bestehende Pfade, Regel-IDs und Anker inventarisieren und bei Bedarf auf die neuen Talentnoten verweisen; Navigation, Index und Buch-Includes ohne doppelte PDF-Tabellen aktualisieren.
- [ ] 2.3 XML-Waffenabgleich an die neue Talentstruktur anbinden oder nicht unterstützte Fälle ausdrücklich als offen melden.

## 3. Sync-Workflow

- [ ] 3.1 Manuellen und zeitgesteuerten GitHub-Sync mit lesendem Zugang und isoliertem Prüf-PR implementieren; vorhandene menschliche Änderungen schützen.
- [ ] 3.2 Alle nicht übernommenen Waffen mit Namen, Sheet-Zeilennummer und Grund im PR kommentieren, nötigenfalls auf mehrere Kommentare verteilt; auch bei unveränderten Tabellen einen Prüf-PR ermöglichen.
- [ ] 3.3 Nicht erreichbare, leere oder insgesamt unbrauchbare Quelle behandeln, ohne vorhandene Tabellen zu überschreiben oder den unabhängigen PDF-Workflow zu blockieren.
- [ ] 3.4 Einrichtung, Zeitplan, Sheet-Zugriff, Überprüfung des PRs und Fehlerbehandlung dokumentieren.

## 4. Prüfung

- [ ] 4.1 Generator mit A–I-Beispielen, Crew-Namen aus dem Sheet, Formelergebnissen, Ladezeit, Talentvarianten, doppelten Namen, unbekannten Eigenschaften und fehlerhaften Einzelzeilen prüfen.
- [ ] 4.2 PR-Kommentare vollständig und ohne externe Schreibvorgänge prüfen; fehlerhafte Gesamtquelle, unveränderte Ausgabe und wiederholten Sync prüfen.
- [ ] 4.3 `npm run validate:links`, `npm run validate:metadata`, `npm run validate:orphans`, `npm run rulebook:test` und Buchauflösung ausführen; Navigation gezielt prüfen.
- [ ] 4.4 OpenSpec strikt validieren; den PDF-Build wie vereinbart beim Merge auf `main` ausführen lassen.
