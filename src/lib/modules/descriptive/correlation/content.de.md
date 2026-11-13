<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Bewegen sich zwei Größen gemeinsam? An heißen Tagen verkauft ein Eisstand mehr, an kalten weniger. Der
**Korrelationskoeffizient r** drückt das in einer Zahl aus: +1 heißt, die Punkte liegen genau auf einer steigenden
Geraden, −1 auf einer fallenden, und 0 bedeutet, dass es gar kein _lineares_ Muster gibt.

Wähle eine Ziel-Korrelation ρ und sieh dir die Punktwolke an, die dazu entsteht. Die Punkte kannst du verschieben,
und r zieht mit.

<Simulation />

Das zweite Beispiel, das **Anscombe-Quartett**, zeigt, warum du deine Daten immer zeichnen solltest. Vier Datensätze
mit je 11 Punkten haben fast genau dieselben Mittelwerte, Varianzen, dasselbe r (etwa 0,82) und dieselbe
Regressionsgerade ŷ ≈ 3,0 + 0,5·x, diese Zahlen allein unterscheiden sie also nicht. Einer ist ein sauberer linearer
Trend, einer eine Kurve, einer eine Gerade mit einem einzelnen Ausreißer, und im vierten erzeugt ein einzelner Punkt
weit rechts den ganzen Trend.

<TryThis>

- Stelle ρ nacheinander auf **0,3**, **0,7** und **−0,9** und vergleiche die Wolken mit den Referenzbildern unter
  dem Diagramm. Ab welchem Wert erkennst du deutlich einen Trend?
- Setze ρ = **0**, wähle n = **10** und drücke etwa zwölfmal auf **Neuer Zufallslauf**. Wie groß kann r allein
  durch Zufall werden, obwohl die wahre Korrelation null ist? Wiederhole das mit n = **100**.
- Setze ρ = **0,6** und zieh einen einzelnen Punkt entgegen dem Trend in eine weit entfernte Ecke (zum Beispiel
  heißer Tag, fast kein Verkauf). Wie stark ändert sich r bei n = **10**, wie stark bei n = **100**?
- Sieh dir das U-förmige Referenzbild an: Der Zusammenhang ist offensichtlich, trotzdem ist r etwa 0. Was sagt dir
  das darüber, was r misst?
- Beobachte die getönten Quadranten, während du einen Punkt von einem Quadranten in einen anderen ziehst. Welche
  Quadranten treiben r nach oben, welche nach unten?
- Wechsle das Beispiel zum **Anscombe-Quartett**. Welcher der vier Datensätze passt gut zu einer Geraden, und bei
  welchen würdest du r und Regressionsgerade nicht einfach so angeben? Vergleiche die Kennzahlen, dann die Bilder.
- Lade **Datensatz IV** und zieh den einzelnen Punkt bei x = 19 nach unten und nach oben. Zieh ihn dann auf x = 8, auf
  die Höhe der anderen. Was bestimmt r in diesem Datensatz, und was passiert mit der Geraden (und mit r), wenn alle
  Punkte dasselbe x haben?

</TryThis>

## So wird r berechnet

Für jeden Punkt schaust du, wie weit er von den Mittelwerten x̄ und ȳ entfernt liegt. Die gestrichelten Linien
teilen das Diagramm in vier Quadranten. Ein Punkt oben rechts oder unten links hat zwei Abweichungen mit gleichem
Vorzeichen, ihr Produkt ist positiv. Ein Punkt oben links oder unten rechts hat entgegengesetzte Vorzeichen, das
Produkt ist negativ. r addiert alle diese Produkte und skaliert das Ergebnis so, dass es immer zwischen −1 und +1
liegt:

<Formula tex={String.raw`r = \frac{\sum_{i=1}^{n} (x_i - \bar x)(y_i - \bar y)}{\sqrt{\sum_{i=1}^{n} (x_i - \bar x)^2 \cdot \sum_{i=1}^{n} (y_i - \bar y)^2}}, \qquad -1 \le r \le 1`} />

Weil die Formel misst, wie gut die Punkte einer **Geraden** folgen, kann ein gekrümmtes Muster r ≈ 0 haben. Weil sie
auf quadrierten Abweichungen beruht, zieht ein weit entfernter Punkt stark an r, besonders in kleinen Stichproben.
Und ein hohes r sagt, dass zwei Größen gemeinsam steigen oder fallen, nicht dass die eine die andere verursacht:
Eisverkauf und Sonnenbrand steigen beide mit der Temperatur. Ein späteres Kapitel verbindet r mit Kovarianz und
Regression.

**Fazit:** r beschreibt Stärke und Richtung eines _linearen_ Zusammenhangs. Schau dir das Streudiagramm an, bevor
du der Zahl traust, sei vorsichtig bei einzelnen Extrempunkten und kleinen Stichproben, und lies keine Ursache
hinein.
