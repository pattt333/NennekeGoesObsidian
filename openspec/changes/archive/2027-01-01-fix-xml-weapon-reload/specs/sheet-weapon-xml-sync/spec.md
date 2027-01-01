## ADDED Requirements

### Requirement: Ladezeiten regelkonform übertragen
Der XML-Waffenabgleich SHALL bei einer im Sheet angegebenen Ladezeit die Waffeneigenschaft `Ladezeit (1KR)` vorschlagen. Ein abweichender numerischer KR-Wert SHALL mit Waffenname, Zeile und tatsächlichem Wert im Prüfbericht erscheinen. Unverständliche Angaben SHALL keine unbelegten Waffenänderungen auslösen.

#### Scenario: Ladezeit eine Kampfrunde
- **WHEN** eine gültige Waffe im Sheet `1KR` als Ladezeit hat
- **THEN** enthält ihr XML-Vorschlag `Ladezeit (1KR)` und der Waffenabgleich wird fortgesetzt

#### Scenario: Abweichende Ladezeit
- **WHEN** eine gültige Waffe im Sheet `2KR` als Ladezeit hat
- **THEN** enthält ihr XML-Vorschlag `Ladezeit (1KR)` und der Prüfbericht nennt die abweichenden `2KR` und die Sheet-Zeile

#### Scenario: Nicht interpretierbarer Wert
- **WHEN** die Ladezeit nicht interpretierbar ist
- **THEN** werden keine unbelegten Änderungen am XML-Waffenbestand vorgeschlagen und der Grund wird gemeldet
