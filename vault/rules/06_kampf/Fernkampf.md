---
id: rule.kampf.fernkampf
title: "Fernkampf"
type: rule
tags:
  - kampf
---
<!-- Source: Chapters/06_kampf/Fernkampf.tex -->

<a id="sec-fernkampf"></a>

## Fernkampf

Fernkampfangriffe (FK) führt man in mehreren Schritten aus:
1. Auswahl der Modifikationen: Du gibst zu [Beginn der Kampfrunde](06_Kampf.md#sub-inisystem) an mit welchen Modifikationen du diesen Angriff ausführst (am besten fluffig ausgedrückt), denn diese können deinen INI-Modifikator vorgeben.
1. Danach würfelst du deine INI aus
1. Bis du an der Reihe bist, führt dein Charakter die [Aktion Konzentration](06_Kampf.md#sec-aktionen) aus. Dabei kommen alle Regeln für die Konzentration zum Einsatz.
1. Wenn du an der Reihe bist, wählst du ein Ziel in Reichweite
1. Probe: Zuletzt würfelst du eine Probe auf die Fernkampf-Fertigkeit, zu der deine Waffe gehört. Diese Probe wird gegen eine Schwierigkeit von 12.

Genau wie Nahkampfangriffe werden auch Fernkampfangriffe durch die Umgebung modifiziert, zum Beispiel durch die Größe und Bewegung des Ziels. Bei einer Bewegung des Ziels zählt immer die Grund GS des Ziels als Kategorisierung (schnell, sehr schnell, extrem schnell) (auch wenn es Buffs hat, die im Nachhinein die GS erhöhen (z.B. Axxeleratus)). Eine Ausnahme stellen Wesen mit dem Vorteil Paraphysikalität dar. Diese sind nicht an physikalische Einschränkungen gebunden und können auch etwaige Bonusse beachten, wenn ihre Kategorie bestimmt wird.

Der Meister sollte in fast allen Situationen Umgebungsnachteile verteilen. Zum Beispiel sollte ein Innenraum bei Tag oder ein Wald schon als eingeschränkte Sicht zählen. Sobald im Offenen gekämpft wird sollte ein Nachteil für Wind bestehen, außer es herrscht durch übernatürliche Umstände Windstille.

<table>
  <thead>
    <tr><th colspan="4"><strong>Modifikatoren im Fernkampf (Beispiele)</strong></th></tr>
  </thead>
  <tbody>
    <tr><th colspan="2"><strong>Untergrund</strong></th><th colspan="2"><strong>Sicht</strong></th></tr>
    <tr><td>Unsicherer Untergrund (knietiefes Wasser)</td><td>-4</td><td>eingeschränkte Sicht</td><td>-4</td></tr>
    <tr><td>Schwieriger Untergrund (hüfttiefes Wasser)</td><td>-8</td><td>schlechte Sicht</td><td>-8</td></tr>
    <tr><td>Sehr schwieriger Untergrund (unter Wasser)</td><td>-12</td><td>sehr schlechte Sicht</td><td>-16</td></tr>
    <tr><td>Nahezu unpassierbarer Untergrund</td><td>-16</td><td>Dunkelheit</td><td>Glückstreffer</td></tr>
    <tr><th colspan="2"><strong>Größenklasse des Ziels</strong></th><th colspan="2"><strong>Umgebung</strong></th></tr>
    <tr><td>Riesig (Drache, Riese)</td><td>+8</td><td>Leichte Brise</td><td>-2</td></tr>
    <tr><td>Groß (Pferd, Oger)</td><td>+4</td><td>Starke Böe</td><td>-4</td></tr>
    <tr><td>Mittel(Mensch, Elf, Zwerg)</td><td>0</td><td>Sturm</td><td>-8</td></tr>
    <tr><td>Klein (Wolf, Reh)</td><td>-4</td><td></td><td></td></tr>
    <tr><td>Sehr Klein</td><td>-8</td><td></td><td></td></tr>
    <tr><td>Winzig (Kröte, Spatz)</td><td>-12</td><td></td><td></td></tr>
    <tr><th colspan="2"><strong>Bewegung</strong></th><th colspan="2"><strong>Sonstiges</strong></th></tr>
    <tr><td>Schnell (laufender Mensch; GS 1-7)</td><td>–4</td><td>Halbe Deckung</td><td>-4</td></tr>
    <tr><td>Sehr Schnell (Pferd; GS 8-12)</td><td>-8</td><td>Dreivierteldeckung</td><td>-8</td></tr>
    <tr><td>Extrem Schnell (fliegender Vogel; GS &gt;= 13)</td><td>-16</td><td>Berittener Schütze</td><td>-4</td></tr>
  </tbody>
</table>

<a id="subsec-schusseinkampf"></a>

### Schüsse in Nahkämpfe

Bei Schüssen in Nahkämpfe (2 oder mehr Kontrahenten) steigt die Chance einen Verbündeten zu treffen enorm. Die Patzerchance bei Schüssen in Nahkämpfe hängt von der Art ab. Sie steigt um zusätzliche -2/-4 in [Duell/Kampfgetümmel](Angriff_Verteidigung.md#subsec-reichweite).

<a id="subsec-reichweitefernkampf"></a>

### Reichweite von Fernkampfwaffen

Wie Nahkampfwaffen besitzen Fernkampfwaffen ebenfalls eine Reichweite. Bei jeder Fernkampfwaffe ist jeweils eine Reichweite angegeben. Diese Reichweite kann die Waffe unter normalen Umständen nicht überschreiten. Mit Manövern kann die Reichweite jedoch modifiziert werden.

<a id="subsec-verteidigungfernkampf"></a>

### Verteidigung gegen Fernkampfangriffe

Wenn ein Charakter einen Schützen beim Zielen beobachtet, kann er eine Verteidigung gegen den Fernkampfangriff ausführen. Dazu muss er eine Reaktion aufwenden Schild-VT (28, I) oder Athletik (Ausweichen)-Probe (28, I) ablegen. Befindet sich der Schütze im Kontrollbereich des Charakters, genügt eine freie Aktion, um seine Waffe beiseite zu schlagen.

<a id="subsec-patzer-im-fernkampf"></a>

### Patzer im Fernkampf

Wann immer dir ein Fernkampfpatzer unterläuft, musst du 2W6 auf die Patzertabelle werfen.
| **2W6** | **Auswirkung** |
| --- | --- |
| **2** | Du erhältst einen Stack Blutung |
| **3** | Du verbrauchst doppelt so viel Munition |
| **4-8** | Fehlschuss, du musst deine Waffe mit einer Aktion Bereit machen. |
| **9-11** | Ein Verbündetes Ziel in Reichweite (vom Spielleiter gewählt oder nächstes Ziel in der Schusslinie) erleidet die Hälfte deines normalen Waffenschadens (aufgerundet). Falls keines vorhanden ist, verfehlt der Schuss knapp deinen eigenen Fuß. |
| **12** | Du erleidest deinen Waffenschaden. |


---

**Regelbuchnavigation:** ← [Angriff Verteidigung](Angriff_Verteidigung.md) · ↑ [Kampf](06_Kampf.md) · [Weitere Kampfregeln](Weitere_Kampfregeln.md) →
