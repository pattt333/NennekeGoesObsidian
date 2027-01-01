## Context

Der Sheet-Snapshot enthält Ladezeiten in Spalte F. Der Generator akzeptierte nur leer und `x`, deshalb stoppte der vollständige Waffenabgleich beim ersten `1KR`. Der Nutzer hat `Ladezeit (1KR)` für die XML bestätigt, auch bei der noch abweichenden Angabe `2KR` des Doppelläufers.

## Goals / Non-Goals

**Goals:** Waffenabgleich für gültige Ladezeitangaben ermöglichen und Abweichungen zur bestätigten Regel mit Waffenname und Sheet-Zeile melden.

**Non-Goals:** Sheet oder versionierte XML direkt ändern, andere XML-Felder umdeuten, den bestehenden Prüf-PR oder die Meldung übriger offener Punkte abschalten.

## Decisions

- Leere Ladezeit erzeugt keine zusätzliche Eigenschaft; `x` und positive `nKR`-Werte ergeben `Ladezeit (1KR)`. Ein `n` ungleich 1 erzeugt zusätzlich einen konkreten Berichtshinweis. Nicht interpretierbare Angaben bleiben ein sicherer Fehler.
- Vorhandene gleichartige Ladezeiteigenschaften werden nicht dupliziert; andere Eigenschaften, Kampfstile und bestehende XML-Felder bleiben erhalten. Die XML wird ausschließlich über den bisherigen Prüf-PR vorgeschlagen.
- Status 2 für offene Prüfungen bleibt bestehen; ein erfolgreicher Waffenabgleich bedeutet nicht, dass andere Regeln geprüft sind.

## Risks / Trade-offs

- [Sheet widerspricht der bestätigten Regel] → Wert, Zeile und Übernahme stehen im Prüfbericht; die Sheet-Quelle bleibt unverändert.
- [Fehlerhafter oder unvollständiger Snapshot] → Keine unbelegten Löschungen; bisherige Schutzprüfungen bleiben wirksam.

## Validation Strategy

Gezielte Tests für leere, alte und aktuelle Ladezeiten, Konflikte, Mehrdeutigkeiten und unveränderte XML-Daten; aktueller Snapshot mit bestehenden XML-Einträgen prüfen, ohne XML zu schreiben; relevante XML-Testreihe und OpenSpec-Validierung ausführen.
