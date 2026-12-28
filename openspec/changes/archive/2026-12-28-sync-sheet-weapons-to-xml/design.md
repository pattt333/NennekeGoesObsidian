## Context

Der Sheet-Sync erzeugt versioniertes Markdown aus `Gegenstände!A:I`; das PDF verwendet den geprüften Stand. Der XML-Abgleich liest derzeit Waffen aus Markdown und vergleicht nur einige ihrer Werte. Im bestehenden XML stehen Waffeneigenschaften im Text des `<Waffe>`-Elements. Spalte BY enthält allgemeine Beschreibungen und ist für diesen Change nicht relevant.

## Goals / Non-Goals

**Ziele:** Ein gemeinsamer geprüfter Sheet-Stand für PDF und XML-Waffen; alle Profile mit eindeutiger Fertigkeit im XML abbilden und XML-Waffen ohne entsprechendes Sheet-Profil entfernen; unveränderte Prüfung und Veröffentlichung über PR und Nextcloud.

**Nicht Ziele:** Spalte BY lesen, XML-Kompatibilität grundsätzlich untersuchen, eine neue Datenbank entwerfen, andere Regeltypen umstellen oder KI für die Übernahme der Waffeneigenschaften einsetzen.

## Decisions

1. **Geprüfter Snapshot:** Derselbe lesende Abruf A–I und BZ erzeugt Markdown und strukturierte, versionierte XML-Abgleichsdaten. Die PDF-Tabellen verwenden nur A–I; BZ enthält die Fertigkeit für XML. Beides liegt im selben Waffen-Prüf-PR, damit nach dessen Merge der XML-Workflow denselben Stand verwendet. Ein Live-Abruf im XML-Workflow könnte dagegen einen anderen, ungeprüften Stand liefern. Einzelfehler bleiben im Sheet-PR sichtbar; bei Gesamtfehler bleiben vorhandene Daten erhalten.
2. **Identität und Bestand:** Talentgruppe und Name einschließlich der Varianten identifizieren Profile. Der vollständige gültige Sheet-Stand bestimmt den XML-Waffenbestand: neue Profile werden angelegt, vorhandene aktualisiert und XML-Waffen ohne Sheet-Profil entfernt. Der Prüf-PR zeigt Hinzufügungen, Änderungen und Löschungen. Bei unvollständigem oder unbrauchbarem Snapshot darf kein vollständiger Abgleich oder Löschung behauptet werden.
3. **Waffenwerte und Eigenschaften:** Für eindeutig passende bestehende Waffen werden sicher übersetzbare Werte aus A–I mit ihren entsprechenden vorhandenen XML-Attributen verglichen. Spalte I liefert den Elementtext der Waffe im bisherigen Eigenschaftenformat. Formatierung und XML-Sonderzeichen müssen korrekt behandelt werden; eine eindeutige leere Eigenschaftenzelle kann vorhandene Eigenschaften entfernen. Nicht übersetzbare Werte oder uneindeutige Inhalte werden gesondert gemeldet. Keine beliebigen XML-Attribute, Skripte oder nicht vom Sheet abgedeckte Daten ändern.
4. **Prüfung und Auslieferung:** Sheet-Sync erzeugt wie bisher einen Prüf-PR; nach dessen Merge erstellt der bestehende XML-Workflow bei Änderungen einen separaten XML-Prüf-PR. Ein Merge der XML nach `main` löst den bestehenden Nextcloud-Upload aus. Eigenschaften aus Spalte I werden deterministisch behandelt; DeepSeek bleibt für die übrigen bestehenden Regelvergleiche verfügbar und soll Waffentexte nicht zusätzlich umschreiben. Keine direkten Bot-Commits auf `main`.
5. **Ausfall und Trennung:** Der XML-Abgleich verwendet den letzten freigegebenen Snapshot und kann ohne Sheet-Netzzugriff laufen. Fehlende oder beschädigte Snapshots werden ausdrücklich als offen gemeldet; sie dürfen nicht zu leeren Waffentexten oder Löschungen führen. Andere Regeltypen und bestehende manuelle XML-Daten bleiben erhalten.
6. **Ausnahmen und fehlende Werte:** Die 17 Profile mit mehreren oder allgemein gehaltenen Fertigkeiten bleiben vorerst vom XML-Abgleich ausgenommen und werden gemeldet. Eine leere TP-Zelle bedeutet keinen Schaden und wird wie bei den vorhandenen XML-Netzen durch 0W6+0 dargestellt. Neue Waffen erhalten auf Wunsch keine Kampfstile; eindeutig zugeordnete bestehende Waffen behalten ihre bisherigen Kampfstile.

## Risks / Trade-offs

- Ein Sheet-Wert lässt sich nicht direkt als XML-Wert darstellen → im Bericht mit Quelle und Grund aufführen und bisheriges Feld erhalten.
- Varianten oder Namen passen nicht eindeutig → explizite Zuordnung prüfen lassen; keine automatische Auswahl.
- Ein Snapshot kann unvollständig sein → ausgelassene Zeilen im Sheet-Prüf-PR und XML-Bericht sichtbar machen; keine unbemerkten Löschungen.

## Migration Plan

Den Snapshot im Sheet-Sync ergänzen und mit repräsentativen Sheet-Daten erzeugen. Danach den XML-Abgleich auf diesen Stand umstellen, Abweichungen prüfen und den bestehenden PR-/Upload-Weg beibehalten. Bei Rücknahme per Git die betroffenen Workflow- und Datenänderungen zurücksetzen; das zuletzt gemergte XML bleibt verfügbar.

## Content and Link Impact

Keine Vault-Dateien, Wikilinks, Navigation oder PDF-Reihenfolge werden geändert; daher sind keine Weiterleitungen nötig.

## Validation Strategy

Deterministische Snapshot-Erzeugung, gültige und leere Eigenschaften, XML-Escaping, numerische und nicht übersetzbare Werte, Varianten, Mehrdeutigkeiten, fehlende Daten und unveränderte andere XML-Typen mit gezielten Tests prüfen. Den bestehenden XML-Testlauf und die PR-/Upload-Entscheidungslogik lokal prüfen; OpenSpec strikt validieren. PDF-Build wie vereinbart nach Merge auf `main`.
