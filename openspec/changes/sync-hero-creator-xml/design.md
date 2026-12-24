## Context

Die gelieferte XML enthält unter anderem Vorteile, Fertigkeiten, Talente, Waffen, Regeln, übernatürliche Fertigkeiten, Einstellungen, Plugins, Löschanweisungen und Skripte. Beispielsweise fasst Markdown Einkommen I–IV zusammen, während XML einzelne Vorteile enthält. Gleichnamige Vorteile und Manöver sind verschiedene XML-Typen. Ziel sind die aktuelle Desktopversion von [Sephrasto](https://github.com/Aeolitus/Sephrasto) sowie die Web-App [sephrasto.de](https://sephrasto.de), zu der die Gruppe wechselt. Der bestehende Workflow veröffentlicht das PDF bei Push auf `main`.

## Goals / Non-Goals

**Ziele:** Versionierte XML; nachhaltige Zuordnung zu maßgeblichen Regelstellen; nachvollziehbarer Grund- und Folgeabgleich; prüfbarer Änderungs-PR; Nextcloud-Upload nach XML-Änderungen auf `main`.

**Nicht Ziel:** XML als vollständiges Regelwerk behandeln, alle Texte blind angleichen, spielmechanische Entscheidungen erfinden oder unbestätigte KI-Ergebnisse automatisch nach `main` übernehmen.

## Decisions

1. **Quelle:** Die angehängte XML wird unverändert als `integration/heldensoftware/nenneke_regeln.xml` übernommen. Markdown ist für dargestellte Regeln maßgeblich; XML bleibt Quelle für softwarespezifische Daten. Eine XML-Basisdatenbank oder Plugin-Abhängigkeit darf nicht als bereits vollständig in der Datei vorhanden angenommen werden.
2. **Identität und Abdeckung:** Eine versionierte Zuordnung verknüpft Regel-ID und stabilen Abschnitt mit XML-Typ und XML-Name und erlaubt mehrere Ziele, Varianten und Felder pro Abschnitt. Mehrdeutigkeiten, fehlende Einträge, bewusst ausgeschlossene Inhalte sowie noch nicht unterstützte Kategorien werden ausdrücklich berichtet. Keine Heuristik darf eine unsichere Zuordnung als bestätigt ausgeben. Die vorhandenen Dateikennungen reichen für Tabellenzeilen und mehrere Talente pro Datei nicht immer aus; dafür werden bei Bedarf unsichtbare, stabile Abschnittskennungen ergänzt und auf Rendering sowie PDF-Auflösung geprüft. Vorhandene Anker, Wikilinks, Reihenfolge und lesbare Darstellung bleiben erhalten.
3. **Grundabgleich und fortlaufende Prüfung:** Der Grundabgleich erzeugt einen nachvollziehbaren Bericht mit offenen Abweichungen; sie gelten nicht automatisch als akzeptiert. Folgeprüfungen gleichen den aktuellen relevanten Stand mit der aktuellen XML ab und beziehen zusätzlich Änderungen seit dem letzten Vergleich ein. Ein gescheiterter oder ausgelassener Lauf darf spätere Prüfungen nicht dauerhaft überspringen lassen. Manuelles erneutes Ausführen und expliziter Vollabgleich sind möglich. Bereits gemeldete offene Fälle bleiben sichtbar, auch wenn ihre Markdown-Datei nicht erneut verändert wird.
4. **Prüfung und DeepSeek:** Strukturierte Felder werden soweit zuverlässig aus den Quellen extrahierbar deterministisch verglichen. DeepSeek bewertet freie Texte und schlägt feldbezogene Änderungen mit Begründung und Quellenstellen vor. Es erhält nur relevante Ausschnitte; Antworten müssen einem Schema entsprechen. Ungültige Antworten, Ausfälle, fehlende Geheimnisse, Mehrdeutigkeiten und nicht unterstützte Strukturen werden als offene Prüfung gemeldet, niemals als Gleichstand. Die Kosten und die Datenübermittlung werden dokumentiert.
5. **Änderungsvorschlag:** Ein eigener Branch und Prüf-PR enthalten ein maschinell validiertes, möglichst kleines XML-Diff und einen Bericht mit Quellen, Feldwerten, Unsicherheiten und manuellen Prüfschritten. Unsichere Löschungen, Umbenennungen oder Skriptänderungen werden nur gemeldet. Keine eigenmächtige Neuinterpretation von EP, Voraussetzungen oder Software-Skripten. Existierende offene Prüf-PRs werden bei neuem `main`-Stand aktualisiert, ohne menschliche Änderungen zu überschreiben; andernfalls wird ein neuer PR mit Konflikthinweis erstellt. Kein leerer PR und kein Prüf-PR durch den eigenen PR-Merge in einer Endlosschleife.
6. **XML-Treue:** Parser und Serialisierung müssen die vorhandene XML-Deklaration, interne Entity `nbsp`, DOCTYPE, UTF-8, strukturierte Attribute, Einstellungen, `Remove`-Einträge, eingebettete Skripte und nicht betroffene Einträge erhalten. Keine externen Entities oder Netzwerkzugriffe beim Parsen. Referenzen und Voraussetzungen prüfen, soweit die vorhandenen Informationen das erlauben; Änderungen an Namen und Referenzen sind nur bei bestätigter Zuordnung vorzuschlagen. Validierung der Wohlgeformtheit ersetzt keinen Importtest in der Zielsoftware.
7. **GitHub und Nextcloud:** Ein eigenständiger Job prüft Pushes auf `main` und unterstützt manuellen Start. Der XML-Upload läuft bei tatsächlicher XML-Änderung auf `main`, einschließlich des Merges des Prüf-PR, und lädt genau diese Datei als `nenneke_regeln.xml` in denselben per WebDAV konfigurierten Ordner wie das PDF. Der PDF-Release-Job bleibt unabhängig. Fehler beim Abgleich oder Upload werden sichtbar; erneute Ausführung ist dokumentiert. Secrets werden nicht protokolliert. Die PR-Erstellung benötigt passende Repository-Einstellungen und einen dafür geeigneten Bot-Token; Aktionen, die untrusted PR-Code mit Secrets ausführen, sind ausgeschlossen.

## Risks / Trade-offs

- KI kann Regeln falsch deuten → belegte Vorschläge, sichtbare Unsicherheit und menschliche PR-Prüfung.
- Die XML kann heute schon abweichen → initialer Gesamtbericht und weiterhin sichtbare offene Fälle.
- Anwendungsspezifische XML-Semantik und externe Basisdaten sind möglicherweise nicht vollständig prüfbar → nicht betroffene Felder erhalten und Importtest als manuelle Freigabe dokumentieren.
- Namen können von Skripten oder externen Charakterdateien referenziert werden → Umbenennungen und Referenzfolgen im PR ausweisen, ohne Kompatibilität zu behaupten.
- API-Ausfall oder fehlende Rechte → Abgleich nicht als erfolgreich ausgeben; Wiederholung und erforderliche Einrichtung dokumentieren.

## Migration Plan

XML zuerst versionieren und unveränderte Struktur prüfen; aktuelle Desktopversion sowie Import, Format und Plugin-Unterstützung der Web-App prüfen und dokumentieren; Kategorien und Zuordnungen erfassen; Grundbericht erstellen; gezielte Zuordnungen und Abgleiche ergänzen; Workflow und Secrets konfigurieren; erst nach Prüfung XML-Vorschläge übernehmen. Ein Rollback erfolgt über Git und durch erneute Veröffentlichung einer geprüften XML-Version. Kein automatischer Massenabgleich ohne nachvollziehbaren Prüf-PR.

## Content and Link Impact

Neue XML und Mapping-Dateien liegen außerhalb des Vaults. Bestehende Vault-Pfade und Links werden nicht umbenannt oder verschoben. Falls vorhandene Regeltexte für eine stabile Abschnittsidentität ergänzt werden, bleiben vorhandene Anker, Navigation und PDF-Einbindung erhalten; keine Redirects nötig.

## Validation Strategy

Repräsentative XML-Fixtures und die echte XML auf Rundlauf und Erhaltung wichtiger Konstrukte prüfen; Vergleichsfälle für Namensgleichheit, Umbenennung, mehrere XML-Ziele, fehlende Zuordnung, veraltete XML und fehlerhafte KI-Antworten prüfen. Workflow-Verzweigungen, Wiederholung, Upload-Auswahl und PR-Schleifenschutz ohne externe Schreibvorgänge prüfen. Bei Vault-Änderungen `npm run validate:links`, `npm run validate:metadata` und `npm run rulebook:test`; bei neuen oder verschobenen Vault-Dateien `npm run validate:orphans`. PDF-Build erst beim Merge auf `main`. Import in die Heldensoftware als manuellen Test dokumentieren.

## Open Questions

- Welche Basisdatenbank und Plugin-Versionen verwendet die Gruppe konkret? Die vorliegende XML nennt `WaffenPlus`.
- Unterstützt die Web-App dieselbe XML einschließlich `WaffenPlus`, Skripten und Referenzen vollständig? Das muss anhand verfügbarer Dokumentation und eines Imports geprüft werden; Kompatibilität wird nicht vorausgesetzt.
