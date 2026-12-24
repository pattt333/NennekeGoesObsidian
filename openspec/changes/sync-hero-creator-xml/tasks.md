## 1. Ausgangsdaten und Zuordnung

- [ ] 1.1 Bereitgestellte XML unverändert an den vorgesehenen Repository-Pfad übernehmen; aktuelle Desktopversion und Plugin-Abhängigkeiten sowie XML-Konstrukte erfassen. Import, Format und Plugin-Unterstützung der Web-App prüfen und dokumentieren.
- [ ] 1.2 Kategorien, relevante Felder und Umfang der Datenbank gegen den Vault inventarisieren; XML-exklusive Inhalte und bestehende Abweichungen dokumentieren.
- [ ] 1.3 Versionierte Zuordnungen für Vorteile, Fertigkeiten, Talente, Waffen, übernatürliche Talente und Manöver einführen; Mehrdeutigkeiten und nicht unterstützte Fälle ausweisen.
- [ ] 1.4 Wo erforderlich stabile Abschnittskennungen in den vorhandenen Regeldateien ergänzen, ohne Anker, Navigation oder Buchstruktur zu beschädigen.

## 2. Abgleich und Vorschläge

- [ ] 2.1 XML-lesenden und gezielt aktualisierenden Rundlauf implementieren, der DOCTYPE, Entity, Skripte und nicht betroffene Inhalte erhält.
- [ ] 2.2 Grundabgleich und wiederholbaren Vergleich mit belegten Ergebnissen, offenen Fällen und manuellem Vollabgleich implementieren.
- [ ] 2.3 DeepSeek für freie Regeltexte anbinden; strukturierte Antworten, Unsicherheit, fehlende Secrets und API-Ausfälle behandeln.
- [ ] 2.4 Begrenzte XML-Vorschläge und einen verständlichen Prüfbericht erzeugen; unsichere Löschungen, Umbenennungen und Skriptänderungen nur melden.

## 3. Workflows und Bedienung

- [ ] 3.1 Unabhängigen Main-Workflow und manuelle Ausführung für Abgleich und Prüf-PR einrichten; vorhandene PRs und menschliche Änderungen schützen, Schleifen und leere PRs vermeiden.
- [ ] 3.2 Upload der versionierten XML als `nenneke_regeln.xml` in denselben Nextcloud-Ordner wie das PDF nur bei XML-Änderung auf `main` samt sicherer Wiederholung und sichtbarer Fehler einrichten.
- [ ] 3.3 Einrichtung von API-Key, PR-Rechten und WebDAV-Ziel sowie Datenübermittlung, Grenzen, Grundabgleich, Fehlerbehandlung und manuellen Heldensoftware-Import dokumentieren.

## 4. Prüfung

- [ ] 4.1 XML-Erhaltung und -Validierung sowie repräsentative Abgleichsfälle einschließlich Umbenennungen, Mehrfachzuordnung und offener Altfälle prüfen.
- [ ] 4.2 Fehlerhafte KI-Antworten, fehlende Secrets, Ausfälle, PR-Wiederholung und Upload-Auswahl ohne externe Schreibvorgänge prüfen.
- [ ] 4.3 Bei Vault-Änderungen `npm run validate:links`, `npm run validate:metadata` und `npm run rulebook:test` ausführen; bei neuen oder verschobenen Vault-Dateien auch `npm run validate:orphans`.
- [ ] 4.4 Die OpenSpec-Änderung strikt validieren; den PDF-Build wie vereinbart beim Merge auf `main` ausführen lassen.
