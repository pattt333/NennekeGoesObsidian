## Why

Der XML-Waffenabgleich bricht bei den aktuellen Ladezeitwerten `1KR` und `2KR` ab. Laut bestätigter Regel beträgt die Ladezeit eine Kampfrunde; abweichende Sheet-Werte müssen sichtbar bleiben.

## What Changes

- Ladezeitangaben im Sheet-Snapshot sicher als XML-Waffeneigenschaft `Ladezeit (1KR)` übernehmen.
- Bei einem abweichenden Wert wie `2KR` die bestätigte Ladezeit verwenden und den konkreten Konflikt im Prüfbericht nennen; andere unverständliche Werte nicht erraten.
- Den bestehenden XML-Prüf-PR, die Sicherheitsprüfungen und alle sonstigen offenen Hinweise erhalten.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `sheet-weapon-xml-sync`: Aktuelle Ladezeitangaben verarbeiten und widersprüchliche Sheet-Werte im Bericht nennen.

## Impact

Betroffen sind XML-Waffengenerator, Tests und Dokumentation; Sheet, Vault und versionierte XML werden nicht unmittelbar verändert.

## Validation Impact

Gezielte Generator- und XML-Tests sowie strenge OpenSpec-Validierung; der vollständige KI-Abgleich bleibt dem bestehenden Workflow vorbehalten.
