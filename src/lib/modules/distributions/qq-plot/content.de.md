<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Viele Verfahren setzen voraus, dass Daten – oder die Fehler eines Modells – ungefähr normalverteilt sind. Ein
Histogramm ist dafür ein schlechter Richter: Seine Form hängt von den Klassen ab, und die Ränder, an denen die
Unterschiede am meisten zählen, sind nur ein paar niedrige Balken. Ein **Q-Q-Plot** setzt stattdessen jeden Wert
auf eine Linie. Sind die Daten normalverteilt, folgen die Punkte einer Geraden. Sind sie es nicht, verrät die Art,
wie sich die Punkte biegen, auf welche Weise.

Wähle unten eine Form und schiebe sie von der Normalverteilung weg. Rechts ist jeder Punkt ein Wert: Die sortierten
Werte steigen auf der senkrechten Achse an, und die waagerechte Achse zeigt, wo dieser Wert zu erwarten wäre, wenn
die Daten normalverteilt wären. Fahre mit der Maus über den Q-Q-Plot, um zu sehen, wie ein einzelner Punkt
entsteht.

<Simulation />

<TryThis>

- Wähle **Normal** mit n = 20 und klicke ein paarmal auf **Stichprobe ziehen**. Selbst echt normalverteilte Daten
  zittern um die Gerade, am stärksten an den Enden. Setze den Haken für das Band: Ist es an den Enden breit oder
  schmal? Stell n jetzt auf 1.000.
- Wähle **Rechtsschief** und schiebe den Abstand von normal von 0 auf 100 %. Welches Ende des Q-Q-Plots biegt
  zuerst ab? Fahre über den höchsten Punkt: Wie weit liegt er über der Geraden?
- Wähle **Schwere Ränder** mit voller Stärke und vergleiche beide Diagramme. In welchem siehst du leichter, dass
  die Daten nicht normalverteilt sind? In welche Richtung biegen sich die Punkte am linken und am rechten Ende?
- Vergleiche **Schwere Ränder** und **Leichte Ränder**. Beschreibe beide Muster in je einem Satz.
- Wähle **Zwei Gipfel**. Wo im Q-Q-Plot findest du die Lücke zwischen den beiden Gruppen?
- Stell n auf 1.000, wähle eine beliebige Form und setze den Abstand von normal auf 15 %. Setze den Haken für das
  Band. Zeigt der Q-Q-Plot eine Abweichung? Geh dann auf n = 30 herunter. Welche Stichprobengröße erkennt den
  Unterschied?

</TryThis>

## So entsteht der Plot

Sortiere die n Werte, x₍₁₎ ≤ x₍₂₎ ≤ … ≤ x₍ₙ₎. Der i-kleinste Wert steht für den Anteil pᵢ der Daten unter ihm.
Der Q-Q-Plot zeichnet ihn beim **Quantil der Standardnormalverteilung** für diesen Anteil ein:

<Formula tex={String.raw`p_i = \frac{i - 0{,}5}{n}, \qquad z_i = \Phi^{-1}(p_i), \qquad \text{Punkt } (z_i,\; x_{(i)})`} />

Bei normalverteilten Daten mit Mittelwert μ und Standardabweichung σ liegt der i-kleinste Wert nahe bei μ + σ·zᵢ,
die Punkte liegen also auf einer Geraden. Die Referenzgerade hier verläuft durch das erste und das dritte Quartil.
Sie hängt deshalb nur von der mittleren Hälfte der Daten ab, und die Ränder können sie nicht zu sich ziehen:

<Formula tex={String.raw`\text{Steigung} = \frac{Q_3 - Q_1}{z_{0{,}75} - z_{0{,}25}}, \qquad \text{Gerade durch } (z_{0{,}25},\; Q_1)`} />

So liest du die Abweichungen:

- **Rechtsschief:** Die Punkte krümmen sich wie eine Banane nach oben; das rechte Ende steigt steil an, das linke
  bleibt flach.
- **Schwere Ränder:** eine S-Form. Links tauchen die Punkte unter die Gerade, rechts steigen sie darüber – die
  Extremwerte sind extremer, als eine Normalverteilung sie liefern würde.
- **Leichte Ränder:** das umgekehrte S. Die Extremwerte sind weniger extrem als erwartet.
- **Zwei Gipfel:** eine Stufe. Durch jede Gruppe steigen die Punkte steil an, über die Lücke dazwischen verlaufen
  sie flach.

Kleine Stichproben zittern an den Enden immer, weil einzelne Extremwerte reiner Zufall sind. Das Band zeigt, wie
weit normalverteilte Stichproben derselben Größe Rang für Rang streuen. Eine große Stichprobe deckt dagegen schon
winzige Abweichungen auf. Ob eine Abweichung eine Rolle spielt, hängt vom Verfahren ab: Der t-Test zum Beispiel
kommt bei großen Stichproben gut mit mäßiger Schiefe zurecht, wie das Modul zum Umsatz pro Nutzer zeigt.

**Fazit:** Ein Q-Q-Plot vergleicht die sortierten Daten damit, wo normalverteilte Daten liegen würden. Eine Gerade
heißt normalverteilt. Banane, S-Form und Stufe stehen jeweils für eine andere Art der Abweichung. Beurteile die
Enden im Verhältnis zur Stichprobengröße, bevor du etwas für nicht normalverteilt erklärst.
