## Why

Tabellen sollen im PDF beidseitig 2 cm Seitenrand haben und Regelabschnitte weniger gedrängt wirken. K-Werte sollen in Waffentabellen als eigene Spalte leichter vergleichbar sein.

## What Changes

- PDF-Tabellen erhalten einen Abstand von 2 cm zu beiden Seitenrändern, mit lesbaren und über Seiten umbrochenen Zeilen.
- Die PDF-Typografie erhält mehr Luft zwischen Abschnitten und Absätzen, wobei zusammengehörige Inhalte erkennbar bleiben.
- Die aus Google Sheets generierten Waffentabellen erhalten eine separate K-Spalte statt des K-Werts im Namen; bestehende Profile und Quellen bleiben erhalten.

## Capabilities

### New Capabilities

- `weapon-table-k-column`: K-Werte in einer separaten Spalte der generierten Waffentabellen.

### Modified Capabilities

- `pdf-table-presentation`: Tabellenränder von 2 cm und angepasste Spalten für Waffentabellen.
- `readable-rulebook-pdf-typography`: Bessere räumliche Trennung von Regelabschnitten.

## Impact

Betroffen sind PDF-Filter in `scripts/`, die Sheet-Tabellengenerierung und deren Tests sowie die generierte Waffen-Markdown-Datei unter `vault/rules/06_kampf/waffen/`. Der bestehende PDF-Release-Workflow bleibt zuständig; keine Regelwerte, Dateipfade oder Navigation werden verändert.

## Validation Impact

Gezielte Generator- und Filtertests, Linkvalidierung und ein kleines PDF-Beispiel prüfen Waffenwerte, Layout und Seitenumbrüche. Der vollständige PDF-Build erfolgt nach Merge auf main.
