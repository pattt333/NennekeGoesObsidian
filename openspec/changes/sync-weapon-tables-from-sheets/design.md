## Context

Das Google Sheet `18-27JvW_Qo6rTuaPEtvokab9mz6759LjlgNixLWI-_E`, Blatt „Gegenstände“, ist die verbindliche Datenquelle. Die vorhandenen Waffennotizen sind nach Fertigkeiten gegliedert, während Spalte A Talentgruppen enthält. Das PDF bezieht diese Notizen über `vault/book/chapters/06-kampf.md` ein. Die vorhandene XML-Synchronisation verarbeitet ebenfalls Waffen-Notizen.

## Goals / Non-Goals

**Ziele:** Nur A–I auslesen; eine Tabelle pro Talentgruppe; versionierte Markdown-Ausgabe; Prüf-PR mit allen nicht übernommenen Waffen; PDF aus dem geprüften Markdown-Stand.

**Nicht Ziel:** Das Google Sheet ändern, automatisch XML anpassen, Waffen nach Fertigkeiten gruppieren oder zusätzliche Spalten J und folgende zur Interpretation heranziehen.

## Decisions

1. **Datenquelle:** Ein lesender Zugriff auf die gesamte verwendete Datenregion A–I und die ausgewerteten Formelergebnisse; Spaltenkopf und Daten werden geprüft. Die neun Spalten enthalten Talentgruppe, Name, K-Wert, TP, RW, Ladezeit, AT/PA, Härte und Modifikatoren. Der Fetch liest keine anderen Datenspalten; Zugriffs- und Versionsmetadaten sind für Betrieb und Nachvollziehbarkeit zulässig. Keine automatischen Schreibzugriffe auf das Sheet.
2. **Gruppen und Identität:** Spalte A bestimmt die Talenttabelle; ähnliche Schreibweisen werden nur über eine versionierte, nachvollziehbare Aliasliste zusammengeführt. Sondergruppen für Crews, Geschütze, Zauber und Tiere bleiben als Gruppen aus A erhalten. Jede nichtleere Waffenzeile wird erfasst, ungeachtet ihrer Position oder Nummer; identische Namen in verschiedenen Gruppen bleiben verschiedene Profile. Namen aus Spalte B werden nicht umbenannt oder mit einem Crew-Suffix versehen: Der Nutzer pflegt „(Fernkampf)“ selbst im Sheet. Doppelte Identitäten innerhalb einer Gruppe werden gemeldet statt überschrieben.
3. **Ausgabe:** Ein Generator erstellt versionierte, deterministische Markdown-Tabellen je Talentgruppe, ohne Fertigkeitsüberschriften. Vorhandene Regeltexte und der Hinweis auf die automatische Sheet-Quelle stehen im Waffenkapitel. Angezeigte Werte aus A–I werden vollständig abgebildet; K kann im Namen und Ladezeit in den Eigenschaften stehen, sodass das bestehende PDF-Tabellenformat weiter funktioniert. Offensichtliche rein darstellerische Normalisierungen dürfen den Wert nicht ändern. Bekannte Waffeneigenschaften und Manöver werden nur dann verlinkt, wenn die Zuordnung eindeutig ist; unbekannte Eigenschaften bleiben als Text erhalten und werden nicht erfunden.
4. **Vault und Migration:** Talenttabellen erhalten stabile, kollisionsfreie Kennungen und für Obsidian lesbare Überschriften. Bisherige Waffenpfade und Anker werden vor Umstellung inventarisiert und durch stabile Verweise beziehungsweise Weiterleitungen erhalten; Navigation, Index und Buch-Includes zeigen die Talenttabellen, ohne sie im PDF mehrfach einzubinden. Keine nicht-generierten Regeln oder persönlichen Obsidian-Dateien überschreiben. Die XML-Synchronisation muss die neue Struktur erkennen oder fehlende Unterstützung als offen melden, statt Waffenänderungen still zu übersehen.
5. **Einzelfehler:** Ungültige, mehrdeutige oder nicht zuordenbare einzelne Waffenzeilen werden ausgelassen und vollständig mit Sheet-Zeilennummer, Namen und Grund in einem Prüf-PR-Kommentar aufgeführt. Die übrigen Daten werden normal verarbeitet. Der Kommentar enthält alle ausgelassenen Zeilen und darf nicht stillschweigend gekürzt werden; falls die GitHub-Grenze erreicht wird, wird er auf mehrere Kommentare aufgeteilt. Eine erzeugte Differenz muss im PR zeigen, welche bisherigen Einträge entfallen würden. Ein versionierter, deterministischer Prüfbericht erlaubt nötigenfalls auch einen PR, wenn nur ausgelassene Zeilen und keine Tabellenänderung vorliegen.
6. **Gesamtfehler:** Bei fehlendem Zugriff, ungültigem Tabellenkopf, leerer oder vollständig unbrauchbarer Quelle werden bestehende Tabellen nicht durch leere oder irreführende Ergebnisse ersetzt. Die Ursache wird im Workflow sichtbar gemacht; der unabhängige PDF-Workflow und das letzte freigegebene Markdown bleiben nutzbar. Es wird kein erfolgreicher vollständiger Sync behauptet.
7. **GitHub:** Ein unabhängiger Sync wird manuell und per konfigurierbarem Zeitplan gestartet, da Änderungen im Sheet keinen GitHub-Push auslösen. Er verwendet ein konsistentes Snapshot, erzeugt nur bei Änderungen oder zu meldenden Einzelfehlern einen Prüf-PR und überschreibt keine menschlichen Branch-Änderungen. Nach Merge baut der bestehende `main`-Workflow das PDF aus dem exakt committeten Markdown, nicht erneut aus einem möglicherweise anderen Sheet-Stand. Kein direkter Bot-Commit auf `main`; keine PR-Schleifen.
8. **Zugang:** Der Workflow erhält ausschließlich Lesezugriff auf das Sheet, über ein geeignetes Secret oder einen lesenden Service-Account. Geheimnisse werden nicht versioniert oder protokolliert. Die derzeitige Linkfreigabe erlaubt Bearbeitung; die Freigabe wird nicht ungefragt geändert. Inhalte aus dem Sheet sind Daten, keine auszuführenden Anweisungen.

## Risks / Trade-offs

- Ein Sheet-Snapshot kann nach dem Sync weiter verändert werden; PR und PDF beziehen sich auf den erzeugten und eingecheckten Stand. Der nächste Sync erkennt weitere Änderungen.
- Ausgelassene Zeilen führen zu einem unvollständigen Vorschlag, bleiben aber sichtbar im PR; einzelne fehlerhafte Zeilen blockieren die anderen nicht.
- Ehemalige Pfade und XML-Zuordnungen können bei einer Umstrukturierung brechen; stabile Verweise, Linkprüfung und XML-Abgleich decken dies gezielt ab.
- Das Sheet kann bei jeder Linkfreigabe bearbeitet werden; ein Prüf-PR verhindert die automatische Veröffentlichung ungeprüfter Änderungen.

## Migration Plan

Schema und Talentgruppen inventarisieren, Querverweise prüfen, Generator und Migrationspfad auf einem Branch implementieren, Vorschlag mit vollständigem Zeilenbericht erzeugen und prüfen. Anschließend den separaten Sync-Workflow einrichten; die bestehende PDF-Erstellung bleibt bis zum Merge nutzbar. Rollback über Git auf den vorherigen freigegebenen Markdown-Stand.

## Hinweise aus der Integrationsprüfung

- Das Buch bindet die neun bisherigen Waffennotizen einzeln ein. Ihre Regel-IDs und expliziten Anker müssen erhalten bleiben; insbesondere verweisen die Rast-Regeln auf `Schusswaffen.md#subsec-schusswaffen`.
- `Grosse_Waffen.md` und `Tiere.md` enthalten zusätzlich zu Tabellen eigene Regeltexte. Diese Texte müssen bei der Umstellung im Buch erhalten bleiben.
- Der PDF-Filter erkennt Waffentabellen anhand der sechs Spaltenüberschriften `Waffenname`, `TP`, `RW`, `WM`, `Härte` und `Eigenschaften`. Die generierten Tabellen sollen diese Überschriften beibehalten.
- Der XML-Abgleich sucht Waffen rekursiv, leitet ihre Kategorie bisher aber aus Zwischenzeilen innerhalb der Tabelle ab. Bei Tabellen pro Talent muss die Kategorie stattdessen aus der jeweiligen Talentüberschrift übernommen oder ausdrücklich als nicht unterstützt gemeldet werden.
- Der bestehende Regelbuch-Selbsttest prüft die vier Tabellen in `Grosse_Waffen.md` direkt und muss bei deren Migration angepasst werden.

## Content and Link Impact

Generierte Talentnoten können neue Vault-Dateien sein; bestehende Dateien, IDs, Wikilinks, Anker und Buch-Includes werden gezielt migriert. Alte Links dürfen nicht ins Leere zeigen und alte Tabellen nicht zusätzlich im PDF erscheinen. Der Hinweis gehört an den Anfang des Waffenkapitels.

## Validation Strategy

Generator mit repräsentativen A–I-Daten, Doppelvarianten, Crew-Namen, Formelergebnissen, Ladezeit, Sondergruppen, unbekannten Eigenschaften, defekten Einzelzeilen und leerer/nicht erreichbarer Quelle prüfen; PR-Kommentar ohne externe Schreibvorgänge prüfen. `npm run validate:links`, `npm run validate:metadata`, `npm run validate:orphans`, `npm run rulebook:test` und Buchauflösung ausführen. Navigation bei Bedarf lokal ansehen; PDF-Build erfolgt beim Merge auf `main`. Keine E2E-Tests.
