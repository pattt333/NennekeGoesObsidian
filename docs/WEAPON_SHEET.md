# Waffentabellen aus Google Sheets

Das Tabellenblatt `Gegenstände` liefert für die PDF-Tabellen die Spalten A–I: Talentgruppe, Name, K-Wert, TP, RW, Ladezeit, AT/PA, Härte und Modifikatoren. Zusätzlich wird BZ mit der Fertigkeit für die XML gelesen. Der Export übernimmt angezeigte Formelergebnisse und erzeugt eine Tabelle je Talentgruppe. Die Schreibweisen `Einhandhiebwaffe` und `Kurzfeuerwaffe` werden mit ihren jeweiligen Pluralformen zusammengeführt. Namen, einschließlich Zusätzen wie `(Fernkampf)`, werden im Sheet gepflegt.

Die Datei `vault/rules/06_kampf/waffen/Waffen_nach_Talent.md` wird automatisch erzeugt. Bitte Waffenprofile im Sheet statt in dieser Datei ändern. Nicht übernommene Zeilen stehen mit Zeilennummer und Grund im Prüfbericht und in den PR-Kommentaren. Der letzte freigegebene Stand bleibt bei einem Fehler der gesamten Quelle erhalten.

Aktiviere die Google Sheets API und hinterlege den API-Schlüssel als Repository-Secret `GOOGLE_SHEETS_API_KEY`. Beschränke ihn auf die Sheets API. Das Blatt „Gegenstände“ muss über den Link lesbar sein. Erlaube GitHub Actions das Erstellen von Pull Requests oder hinterlege einen Repository-Token mit Schreibrechten für Contents und Pull Requests als `WEAPON_SYNC_GITHUB_TOKEN`.

Unter Actions → Waffentabellen prüfen lässt sich der Lauf auf main starten. Der Zeitplan steht in `.github/workflows/weapon-sheet.yml` und ist montags um 05:17 UTC eingestellt. Jeder Vorschlag erhält einen eigenen Branch. Prüfe vor dem Merge die Änderungen und Kommentare. Bei mehreren offenen Vorschlägen schließe veraltete PRs. Bei unbrauchbarer Quelle zeigt der Lauf den Fehler. Nach der Korrektur im Sheet erneut starten. Der PDF-Build läuft separat nach dem Merge.

## Weitergabe an die Heldensoftware

Der Waffen-Sync erzeugt aus demselben Abruf einen versionierten Snapshot für den XML-Abgleich und die Markdown-Tabellen. Beide stehen im Waffen-Prüf-PR zur Prüfung bereit. Die Waffeneigenschaften stammen aus Spalte I. Allgemeine Beschreibungen aus BY werden nicht gelesen oder in die XML übernommen.

Nach dem Merge verwendet der XML-Abgleich den freigegebenen Snapshot. Fehlende oder mehrdeutige Zuordnungen und nicht sicher übertragbare Werte erscheinen im Prüfbericht. Bei einem Fehler der gesamten Quelle bleibt der bisherige Stand erhalten. Änderungen an der XML werden separat geprüft. Der XML-Upload nach Nextcloud folgt nach dem Merge der XML-Änderung.

Der XML-Prüf-PR schlägt neue und aktualisierte Waffen sowie die Entfernung von XML-Waffen ohne entsprechendes Sheet-Profil vor. Profile mit allgemeinen oder mehreren Fertigkeiten bleiben vorerst ausgenommen und stehen im Bericht. Eine leere TP-Zelle bedeutet keinen Schaden (0W6+0); neue XML-Waffen erhalten keine Kampfstile. Ein unvollständiger Snapshot blockiert den Austausch des Waffenbestands.
