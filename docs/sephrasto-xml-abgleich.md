# Sephrasto-XML und Regelabgleich

Die Datei `integration/heldensoftware/nenneke_regeln.xml` ist die im Repository gepflegte Sephrasto-XML. Sie wurde unverändert aus der bereitgestellten, funktionierenden Datei übernommen. Einstellungen, Plugins, Skripte und andere nicht betroffene Inhalte bleiben erhalten. Die Markdown-Regeln im Vault sind die Grundlage für Regeländerungen.

## Waffen aus Google Sheets

Für Waffen ist der im Repository geprüfte Snapshot des Blatts `Gegenstände` die Quelle. Er stammt aus demselben Abruf der Spalten A–I und BZ wie die Markdown-Tabellen. BZ liefert die Fertigkeit, I die Waffeneigenschaften im Text des `<Waffe>`-Elements. Die allgemeinen Beschreibungen aus BY bleiben unberücksichtigt. Für die Übernahme der Eigenschaften ist keine KI nötig.

Eine Ladezeitangabe in Spalte F wird im XML-Vorschlag als Waffeneigenschaft `Ladezeit (1KR)` geführt. Steht im Snapshot eine andere numerische Kampfrundenzahl, nennt der Bericht den Sheet-Wert, die Waffe und die Zeile; der Vorschlag verwendet weiterhin die bestätigte Ladezeit von einer Kampfrunde. Der Sheet-Eintrag wird dabei nicht geändert. Unverständliche Ladezeitangaben verhindern einen unbelegten Austausch der Waffen.

Nach dem Merge des Waffen-Prüf-PRs vergleicht der XML-Workflow den freigegebenen Snapshot mit den vorhandenen Waffen. Name, Talent und Varianten dienen der Zuordnung. Abweichende Bezeichnungen können über eine ausdrückliche Zuordnung geklärt werden. Fehlende oder mehrdeutige Zuordnungen sowie nicht übertragbare Werte stehen im Prüfbericht. Der betroffene XML-Eintrag oder das betroffene Feld bleibt erhalten. Bei einem fehlenden oder beschädigten Snapshot werden keine Waffenwerte geleert.

Der XML-Prüf-PR schlägt das Anlegen neuer und das Entfernen nicht mehr im Sheet vorhandener Waffen vor. Profile mit allgemeinen oder mehreren Fertigkeiten bleiben vorerst ausgenommen. Leere TP stehen für keinen Schaden (0W6+0); neue Waffen erhalten keine Kampfstile. Ein unvollständiger Snapshot verhindert den Austausch des Waffenbestands. Änderungen erscheinen im separaten XML-Prüf-PR; nach dessen Merge wird die XML wie bisher nach Nextcloud hochgeladen. Die übrigen Regeltypen behalten ihren bisherigen Abgleich.

Der XML-Abgleich sucht zu Regelstellen passende XML-Einträge und dokumentiert Abweichungen sowie unklare oder noch nicht geprüfte Stellen. Sein Bericht ist eine Arbeitshilfe: Ein eindeutiger Namensvorschlag ist keine bestätigte Identität. Er ersetzt die inhaltliche Prüfung der vorgeschlagenen Änderungen nicht. Der Vollabgleich wird erneut ausgeführt, sodass bestehende offene Abweichungen nicht allein wegen unveränderter Markdown-Dateien verschwinden.

Die versionierte Datei `integration/heldensoftware/rule-mapping.json` enthält ausdrücklich festgelegte Zuordnungen und die Regel für Namenskandidaten. Für andere Regeltypen werden mehrdeutige Zuordnungen, Umbenennungen und XML-Einträge ohne Gegenstück gemeldet statt automatisch gelöscht oder umbenannt. Bewusst ausgenommene XML-Einträge können dort unter `excludedXml` mit `type`, `name` und `reason` festgehalten werden; für `excludedRules` kommt die `sourceId` hinzu. Ohne ausdrückliche Begründung wird nichts ausgeschlossen.

Für eindeutig abgrenzbare Abschnitte speichert `stableAnchors` zusätzlich die Regel-ID und den vorhandenen Abschnittsanker. So lässt sich eine Namensänderung an derselben Stelle als mögliche Umbenennung melden, ohne XML-Namen oder Referenzen eigenmächtig zu ändern. `npm run xml:anchors` ergänzt neue eindeutige Ankerkandidaten und überschreibt vorhandene Einträge nicht. Tabellenzeilen und zusammengefasste Stufen besitzen nicht immer einen eigenen stabilen Anker; ihre Umbenennung bleibt bis zur weiteren Zuordnung offen. Für nicht zugeordnete Einträge nennt der Bericht zusätzlich eindeutig ähnliche Namen als unverbindliche Hinweise zur manuellen Prüfung; sie ändern keine Zuordnung.

Strukturiert vergleichbare Waffenwerte, Fertigkeitsattribute und eindeutig angegebene EP-Werte aus Vorteilstabellen können für den Prüf-PR vorgeschlagen werden. KI-Textvorschläge für eindeutige Namenskandidaten oder explizit zugeordnete Einträge können ebenfalls im Prüf-PR erscheinen; zusammengefasste Stufen und XML-Texte mit HTML werden nur im Bericht zur manuellen Prüfung vorgeschlagen; Waffeneigenschaften stammen deterministisch aus dem Sheet. Voraussetzungen, Charakterbogen-Kurzbeschreibungen, Manöverproben und nicht eindeutig vergleichbare EP-Werte werden als nicht geprüft gemeldet; Skripte werden nicht automatisch verändert. Nicht alle Regelstrukturen können bereits extrahiert werden; fehlende Kandidaten sind im Bericht sichtbar.

Beim lokalen Grundabgleich auf dem `main`-Stand enthielt die XML 2.115 benannte Einträge, der Vault 1.052 extrahierte Regelkandidaten. 772 Namens- beziehungsweise explizite Zuordnungen waren eindeutig, fünf mehrdeutig; 676 XML-Einträge und 280 Regelkandidaten hatten keine eindeutige Zuordnung. Dies sind keine geprüften Fehlerzahlen: Darunter können ausschließlich in der XML vorhandene oder noch nicht unterstützte Inhalte sein. Der vollständige Bericht nennt die einzelnen Stellen.

Die XML enthält unter anderem 244 Vorteile, 23 Fertigkeiten, 842 Talente, 158 Waffen, 114 Regeln und 72 übernatürliche Fertigkeiten. Hinzu kommen beispielsweise Einstellungen, Rüstungen, freie Fertigkeiten und Löschanweisungen; diese sind nicht automatisch Gegenstand des Regelabgleichs. Der derzeitige Extraktor unterstützt noch nicht alle Strukturen; bloße Talentnamen und nur teilweise extrahierte Abschnitte werden als unvollständig gemeldet.

Ein eigenständiger GitHub-Workflow führt den Abgleich bei Änderungen auf `main` und auf manuellen Aufruf aus. Ein Prüf-Pull-Request zeigt gegebenenfalls vorgeschlagene Änderungen; sie gelangen erst nach Prüfung und Merge auf `main`. Die PDF-Erstellung ist unabhängig. Wenn sich die XML auf `main` ändert, wird sie als `nenneke_regeln.xml` im selben Nextcloud-Ordner wie das PDF veröffentlicht.

## Einrichtung

- `DEEPSEEK_API_KEY` als GitHub Actions Secret hinterlegen. Regel- und XML-Ausschnitte werden an DeepSeek gesendet; die Nutzung kann API-Kosten verursachen. `DEEPSEEK_MODEL` kann bei Bedarf als Repository-Variable gesetzt werden.
- Für die automatische PR-Erstellung muss das Repository Actions erlauben, Pull Requests anzulegen. Falls die Berechtigungen des GitHub-Tokens nicht ausreichen, kann ein entsprechend berechtigtes Bot-Token als Secret `XML_SYNC_GITHUB_TOKEN` hinterlegt werden.
- Der XML-Upload verwendet die bestehenden Secrets `NEXTCLOUD_WEBDAV_URL`, `NEXTCLOUD_USERNAME` und `NEXTCLOUD_APP_PASSWORD`; die URL bezeichnet denselben Ordner wie beim PDF-Upload.

## Lokale Prüfung

`npm run xml:sync` führt den Abgleich aus, schreibt `build/xml-sync/report.md` und kann XML-Vorschläge im Arbeitsverzeichnis erzeugen. Für eine Prüfung ohne XML-Änderung `XML_SYNC_DRY_RUN=1` in der Umgebung setzen. Ohne DeepSeek-Schlüssel bleiben die betroffenen Prüfungen ausdrücklich offen; der Bericht darf nicht als Bestätigung der Übereinstimmung interpretiert werden. `DEEPSEEK_API_KEY` kann in der lokalen Umgebung gesetzt werden, ohne ihn im Repository zu speichern. `XML_SYNC_LIMIT` begrenzt optional die Anzahl der KI-geprüften Texte; ausgelassene Texte werden im Bericht als offen markiert. Ausgaben unter `build/` werden nicht versioniert.

`npm run xml:test` prüft die lokale XML-Bearbeitung, Zuordnung und Fehlerbehandlung anhand von Beispielen ohne API-Aufruf.

Textergebnisse werden abhängig vom Regeltext, XML-Text, Modell und der Prüfvorlage in `build/xml-sync/review-cache.json` zwischengespeichert. GitHub Actions stellt diesen Cache bei späteren Läufen wieder her; unveränderte Textpaare benötigen dadurch keine erneute API-Anfrage. Der manuelle Workflow kann mit `refresh_cache` alle Texte neu prüfen; lokal erfüllt `XML_SYNC_REFRESH=1` denselben Zweck. Der Cache enthält KI-Ergebnisse, keine API-Schlüssel.

Wird der Abgleich durch einen API- oder Workflowfehler unterbrochen, bleibt der fehlgeschlagene Lauf sichtbar. Nach Behebung kann er manuell erneut ausgeführt werden. Für den Upload lässt sich derselbe Workflow ebenfalls manuell erneut starten. Die XML kann bei Bedarf über Git auf eine frühere Fassung zurückgesetzt und erneut veröffentlicht werden.
