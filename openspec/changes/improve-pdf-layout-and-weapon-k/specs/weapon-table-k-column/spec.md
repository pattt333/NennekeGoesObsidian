## ADDED Requirements

### Requirement: Separater K-Wert in Waffentabellen

Der Sheet-Sync SHALL den K-Wert jeder gültigen Waffe als eigene Tabellenspalte ausgeben, ohne ihn an den Waffennamen anzuhängen. Er SHALL die Werte unverändert aus der bestehenden Sheet-Quelle übernehmen.

#### Scenario: Waffe mit K-Wert
- **WHEN** eine Waffe mit K-Wert 12 synchronisiert wird
- **THEN** steht ihr Name ohne K-Zusatz in der Namensspalte und 12 in der K-Spalte
- **AND** die übrigen Profildaten bleiben unverändert

#### Scenario: PDF-Waffentabelle
- **WHEN** die generierte Tabelle im PDF dargestellt wird
- **THEN** ist die K-Spalte lesbar und die Tabelle behält ihre mehrseitige Darstellung
