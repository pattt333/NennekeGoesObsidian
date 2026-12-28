# Waffentabellen aus Google Sheets

Das Tabellenblatt `Gegenstände` liefert ausschließlich die Spalten A–I: Talentgruppe, Name, K-Wert, TP, RW, Ladezeit, AT/PA, Härte und Modifikatoren. Der Export übernimmt angezeigte Formelergebnisse und erzeugt eine Tabelle je Talentgruppe. Die Schreibweisen `Einhandhiebwaffe` und `Kurzfeuerwaffe` werden mit ihren jeweiligen Pluralformen zusammengeführt. Namen, einschließlich Zusätzen wie `(Fernkampf)`, werden im Sheet gepflegt.

Die Datei `vault/rules/06_kampf/waffen/Waffen_nach_Talent.md` wird automatisch erzeugt. Bitte Waffenprofile im Sheet statt in dieser Datei ändern. Nicht übernommene Zeilen stehen mit Zeilennummer und Grund im Prüfbericht und in den PR-Kommentaren. Der letzte freigegebene Stand bleibt bei einem Fehler der gesamten Quelle erhalten.

Aktiviere die Google Sheets API und hinterlege den API-Schlüssel als Repository-Secret `GOOGLE_SHEETS_API_KEY`. Beschränke ihn auf die Sheets API. Das Blatt „Gegenstände“ muss über den Link lesbar sein. Erlaube GitHub Actions das Erstellen von Pull Requests oder hinterlege einen Repository-Token mit Schreibrechten für Contents und Pull Requests als `WEAPON_SYNC_GITHUB_TOKEN`.

Unter Actions → Waffentabellen prüfen lässt sich der Lauf auf main starten. Der Zeitplan steht in `.github/workflows/weapon-sheet.yml` und ist montags um 05:17 UTC eingestellt. Jeder Vorschlag erhält einen eigenen Branch. Prüfe vor dem Merge die Änderungen und Kommentare. Bei mehreren offenen Vorschlägen schließe veraltete PRs. Bei unbrauchbarer Quelle zeigt der Lauf den Fehler. Nach der Korrektur im Sheet erneut starten. Der PDF-Build läuft separat nach dem Merge.
