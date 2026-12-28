## Context

Die manuell zusammengeführten Waffenregeln ersetzen mehrere Dateien; interne Links und PDF-Includes verweisen noch auf die alten Pfade.

## Goals / Non-Goals

**Ziel:** Erreichbare Regelabschnitte und ein vollständiger Buchaufbau ohne doppelte Inhalte. **Nicht Ziel:** Regelmechaniken, Sheet-Export oder persönliche Änderungen verändern.

## Decisions

- Eigenschaftenanker in Waffen.md als Ziel nutzen; alte interne Links explizit umstellen. Verweise auf die bisherigen Schusswaffen führen zur generierten Waffentabelle.
- Tierregeltext unverändert in Waffen.md übernehmen; gelöschte Dateien nicht wiederherstellen.
- Entfernte Einträge des Regelindexes durch direkte Links auf Waffenregeln und generierte Tabellen ersetzen; Bucheinbindung auf vorhandene Dateien reduzieren.
- Docsify löst relative Markdown-Links relativ zur aktuellen Notiz auf; die Sidebar verwendet dafür Vault-root-relative Pfade, damit ihre Ziele auf jeder Seite stabil bleiben.

## Risks / Trade-offs

Externe Links auf entfernte alte Dateipfade bleiben ungültig; interne Verweise werden migriert. Die alten Regel-IDs der entfernten Notizen werden nicht automatisch weitergeleitet.

## Content and Link Impact

Die Waffeneigenschaften und Tierregeltexte werden unter Waffen.md konsolidiert, der Regelindex und Links aus Vorteilen und Rastkapitel folgen dem neuen Ort; alte Dateipfade werden nicht wieder angelegt.

## Validation Strategy

Link-, Metadaten-, Orphan- und Buchauflösungsprüfung sowie gezielte Prüfung der betroffenen Links. PDF-Build nach Merge auf main.
