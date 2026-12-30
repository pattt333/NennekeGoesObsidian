## Why

Viele Regelvoraussetzungen nennen Vorteile und Manöver nur als Text; vorhandene Verweise auf Einzelregeln oder Tabellenzeilen erhalten nicht immer einen Tooltip. Dadurch fehlen im PDF und im Vault direkte Wege zu den zugehörigen Regeln.

## What Changes

- Eindeutig identifizierbare Regelverweise im aktuellen Vault systematisch erfassen und als navigierbare Markdown-Links ergänzen; mehrdeutige oder fehlende Ziele dokumentieren, ohne Regeln zu ändern.
- Die Tooltip-Zuordnung für eindeutige Einzelnotizen und Tabellenzeilen verbessern und vollständige, aktuelle Regeltexte einschließlich Voraussetzungen ausgeben.
- Bestehende Navigation, Links, Waffen-Sheet-Synchronisierung und PDF-Veröffentlichung erhalten; unsichere Zuordnungen melden.

## Capabilities

### New Capabilities

- `rule-cross-reference-coverage`: Eindeutige fachliche Regelverweise im Vault sind direkt navigierbar und ungeklärte Fälle nachvollziehbar.

### Modified Capabilities

- `pdf-rule-tooltips`: Tooltip-Abdeckung für eindeutig referenzierte Einzelnotizen und Tabellenzeilen erweitern.

## Impact

Betroffen sind Regelnotizen unter `vault/rules/`, Tooltip- und Validierungsskripte sowie die Autorendokumentation. Keine Regelmechaniken, Dateipfade oder externen Dienste werden verändert.

## Validation Impact

Gezielte Zuordnungs- und Tooltiptests, `npm run validate:links`, Regelbuch-Selbsttest und strenge OpenSpec-Validierung; der vollständige PDF-Build bleibt beim Main-Merge.
