## ADDED Requirements

### Requirement: Zusammengehörige Angaben in einer Zeile
Vorteils- und Stiltabellen SHALL eindeutig zuordenbare Voraussetzungen und Kosten zusammen mit dem zugehörigen Vorteil in einer Zeile darstellen. Der Text und die Reihenfolge der Angaben SHALL erhalten bleiben.

#### Scenario: Vorteil mit mehreren Voraussetzungen
- **WHEN** Attribut, Zauberer und EP-Kosten einem Vorteil vorausgehen
- **THEN** stehen sie untereinander in der linken Zelle derselben Tabellenzeile wie der Vorteil

#### Scenario: Allgemeine Bedingung
- **WHEN** eine Tabellenzeile eine allgemeine Bedingung statt eines einzelnen Vorteils beschreibt
- **THEN** wird diese nicht als individueller Vorteil umgedeutet

### Requirement: Mehrzeilige Zellen im PDF und XML
Der PDF-Build SHALL Zellumbrüche sichtbar darstellen, und die XML-Kandidatenerkennung SHALL Vorteile und Kosten weiterhin erfassen.

#### Scenario: XML-Abgleich nach Umstellung
- **WHEN** eine Vorteilszeile mehrere Voraussetzungen und EP-Kosten enthält
- **THEN** werden der Vorteil und seine EP-Kosten weiterhin erkannt und die Voraussetzungen im Kontext getrennt dargestellt

### Requirement: Platz für Vorteilstexte im PDF
Der PDF-Build SHALL bei zweispaltigen Vorteilstabellen mit der Überschrift „Voraussetzung“ der Voraussetzungsspalte weniger Platz als dem Vorteil einräumen und die Vorteilsspalte linksbündig setzen.

#### Scenario: Vorteil mit mehrzeiligem Regeltext
- **WHEN** eine Vorteilstabelle im PDF ausgegeben wird
- **THEN** ist die Voraussetzungsspalte schmaler als die Regeltextspalte
- **AND** der Regeltext beginnt linksbündig innerhalb seiner Zelle
