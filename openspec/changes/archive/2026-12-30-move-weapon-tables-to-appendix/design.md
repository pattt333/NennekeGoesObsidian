## Context

`vault/book/chapters/06-kampf.md` bindet Waffenregeln und separat die von Sheets erzeugte Datei `Waffen_nach_Talent.md` ein. Die Buchreihenfolge steht in `vault/book/index.md`; der PDF-Build ergänzt die Designprinzipien zuletzt als Anhang.

## Goals / Non-Goals

**Goals:** Tabellen einmalig als eigenständiger PDF-Anhang auf neuer Seite, nach den regulären Kapiteln und vor dem Designanhang. Funktionierender PDF-Verweis aus dem Waffenkapitel und unveränderter Vault-Link.

**Non-Goals:** Waffenwerte, Sheet-Generator, Kampfregeln oder Sortierung der Tabellen verändern.

## Decisions

Eine Anhangsnotiz im PDF-Buchbaum enthält Überschrift, PDF-Seitenumbruch und die einzige Einbindung der bestehenden generierten Datei. Im Kampfkapitel entfällt nur deren bisherige Einbindung samt zugehörigem Umbruch. Der PDF-Filter lenkt den konkreten Link auf die Tabellennotiz zum bestehenden automatisch erzeugten PDF-Überschriftenanker; der Quelllink bleibt für Obsidian bestehen. Im Waffenregeltext wird die Position im Anhang erklärt.

## Content and Link Impact

Es wird eine Buchstrukturdatei hinzugefügt, keine Regeldatei verschoben oder umbenannt. Bestehende Vault-Links und Talentanker bleiben bestehen. Die neue Datei wird über den Buchindex erreichbar gemacht; beim PDF wird der relevante Tabellenlink intern aufgelöst.

## Risks / Trade-offs

Eine doppelte Einbindung würde den Resolver stoppen; Tests prüfen die einmalige Einbindung und Reihenfolge. Die automatisch erzeugte Überschriften-ID wird durch einen PDF-Test abgesichert.

## Validation Strategy

`npm run validate:links`, `npm run validate:orphans`, `npm run rulebook:test`, strenge OpenSpec-Validierung sowie ein repräsentativer PDF-Build mit Inhaltsverzeichnis und anklickbarem Verweis. Die Nutzer-Sichtprüfung kann über den Testbranch erfolgen.
