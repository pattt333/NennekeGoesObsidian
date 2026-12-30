## Context

Der PDF-Build verarbeitet die Markdown-Regeln mit Pandoc und Typst. Einzelne Waffeneigenschaften und Manöver besitzen Anker; Vorteile stehen teilweise in Tabellen, deren gemeinsamer Anker eine ganze Gruppe bezeichnet. Die erzeugten Waffentabellen enthalten Eigenschaften aus Google Sheets als Text. PDF-Viewer unterstützen Hover und Annotationen unterschiedlich; auf Touchgeräten gibt es keinen Mauszeiger.

Eine Stichprobe von 68 verankerten Regelverweisen auf Vorteile, Manöver und Waffeneigenschaften fand jeweils vorhandene Dateien und HTML-Anker. Waffeneigenschaften stehen unter individuellen Ankern und können mehrere Absätze umfassen; Manöver stehen unter Überschriften mit eigenen Ankern. Vorteilstabellen haben dagegen zum Teil nur einen gemeinsamen Gruppenanker. Links ohne Fragment, Wikilinks und andere Bereiche sind in dieser Stichprobe nicht enthalten.

## Goals / Non-Goals

**Goals:** Möglichst vollständige, automatisch aktualisierte Regeltexte für eindeutig bestimmte Einzelregeln; erhaltene Sprungziele; ein nachvollziehbarer Bericht über nicht zugeordnete Fälle.

**Non-Goals:** Regeländerungen, KI-generierte Zusammenfassungen, neue manuell gepflegte Kopien der Regeltexte, Tooltips für große Kapitel und reine Navigation oder eine Zusage identischen Verhaltens in jedem Viewer.

## Decisions

1. **Geprüfte PDF-Felder verwenden.** Ein kleiner Prototyp ersetzt die Link-Annotation durch ein transparentes Formularfeld mit Unicode-Tooltip und derselben Sprungaktion. Der Nutzer hat Anzeige und Links in Foxit bestätigt. `pdf-lib` führt die Nachbearbeitung nach Pandoc/Typst aus; Browser- und Mobil-Reader bleiben gesondert zu prüfen.
2. **Markdown bleibt Textquelle.** Ein Resolver identifiziert die vollständige Einzelregel anhand stabiler Ziele und ihrer Struktur. Überschriften, mehrere Absätze und gegebenenfalls Tabellenzeilen werden berücksichtigt. Bei Vorteilsgruppen darf der sichtbare Linktext nur bei eindeutiger Übereinstimmung eine einzelne Tabellenzeile bestimmen; andernfalls bleibt der Link unverändert und der Fall erscheint im Bericht. Eine Modell- oder KI-Zusammenfassung würde Regeln potenziell verändern und wird nicht verwendet.
3. **Alle geeigneten Einzelregelverweise erfassen.** Interne Markdown- und Wikilinks werden anhand des tatsächlichen Ziels statt bloßer Ankerpräfixe klassifiziert. Kapitel-, Navigations- und externe Links behalten ihr bisheriges Verhalten. Für die generierten Waffentabellen werden Eigenschaftsnamen deterministisch und eindeutig vorhandenen Eigenschaftsdefinitionen zugeordnet; nicht erkannte oder mehrdeutige Namen werden gemeldet, ohne die Waffen zu entfernen.
4. **Tooltip und Verweis ergänzen sich.** Die PDF-Ausgabe behält den regulären Sprung zur Regel. Wenn die vollständige Regel technisch nicht zuverlässig zugeordnet oder dargestellt werden kann, wird keine irreführende Teilbeschreibung ausgegeben; ein bestehender Link bleibt nutzbar und der Fall wird diagnostiziert. Die Tooltiptechnik darf Klickflächen nicht verdecken.
5. **Bestehende Veröffentlichung nutzen.** Ein erfolgreicher regulärer Build erzeugt das angereicherte PDF für den bisherigen Release- und Nextcloud-Weg. Abhängigkeiten und lokale Anleitung werden bei Bedarf angepasst; der vollständige PDF-Build läuft wie vereinbart nach dem Merge auf main.
6. **Links beim Sheet-Import erzeugen.** Der Generator schreibt für eindeutig anhand der Markdown-Definitionen zuordenbare Eigenschaften bereits im Prüf-PR normale Markdown-Links. Anzeige und Parameter bleiben erhalten; nicht zuordenbare Namen bleiben als Text stehen und erscheinen im Prüfbericht. Die Sheet-Daten und der XML-Snapshot bleiben unverändert.

## Content and Link Impact

Bei Bedarf werden stabile Einzelregelanker ergänzt, ohne Dateipfade zu verschieben oder vorhandene Anker zu entfernen. Falls sich ein Ziel dennoch ändern muss, bleiben bestehende Verweise über einen kompatiblen Anker erhalten und Links werden überprüft. Obsidian- und Docsify-Darstellung und die Pflege der Sheet-Daten bleiben grundsätzlich unverändert.

## Risks / Trade-offs

- [Viewer zeigt lange Inhalte nicht vollständig oder kein Hover] → Prototyp und dokumentierte Kompatibilität; funktionsfähiger Link als Rückfall. Mobilgeräte nach Möglichkeit gesondert prüfen.
- [Mehrdeutige Gruppe oder fehlende Definition] → Keine falsche Zuordnung; Bericht mit Quelle und Ziel für spätere Pflege.
- [Annotation stört Link, Zeilenumbruch oder Tabellenlayout] → Repräsentative PDF-Proben einschließlich umbrochener Links und Tabellen prüfen.
- [Regeltext ändert sich] → Inhalt bei jedem Build aus derselben Markdown-Version wie das PDF gewinnen.

## Validation Strategy

Gezielte Tests verwenden kurze Beispielregeln, mehrteilige Texte, Tabellenzeilen, generierte Waffeneigenschaften, Mehrdeutigkeiten und Kapitelverweise. Ein kleines Beispiel-PDF wird in verfügbaren Desktop-, Browser- und, soweit möglich, mobilen Viewern geprüft; Einschränkungen werden festgehalten. Bei Linkänderungen `npm run validate:links`, bei neuen oder verschobenen Vault-Dateien `npm run validate:orphans`; bei geänderter Docsify-Präsentation eine gezielte Vorschau. Kein zusätzlicher End-to-End-Test und kein vollständiger lokaler PDF-Build.

## Open Questions

- Welche anderen Viewer zeigen längere Inhalte und welche Touch-Interaktion tatsächlich an? Foxit wurde erfolgreich geprüft; andere Reader sind nicht zugesichert.
