<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Wirf zwei Würfel und addiere die Augen: Die 7 kommt viel häufiger vor als die 2 oder die 12. Der Grund ist einfaches Abzählen. Von 36 gleich wahrscheinlichen Kombinationen ergeben sechs die Summe 7, aber nur eine die Summe 12. Genau dieses Verhältnis ist die Wahrscheinlichkeit – und wenn du oft würfelst, siehst du sie als relative Häufigkeit.

<Simulation />

<TryThis>

- Wähle **Summe ist 7** und zähle die markierten Felder im Raster. Wechsle dann zu **Summe ≥ 10**. Welches Ereignis hat mehr günstige Felder, und was erwartest du daraus?
- Würfle **10**-mal. Liegt die relative Häufigkeit nahe am theoretischen Wert? Würfle nun **1.000**-mal. Was ändert sich im Diagramm?
- Wähle **mindestens eine Sechs**. Das Raster zeigt 11 günstige Felder. Das Gegenereignis – bei keinem Würfel eine Sechs – hat 5 · 5 = 25 Felder, also 1 − 25/36 = 11/36. Prüfe, dass beides übereinstimmt.
- Wähle **Pasch** und vergleiche mit **Summe ist 7**. Beide haben 6/36. Landen auch beide Häufigkeiten am Ende am selben Punkt?
- Sieh dir die Verteilung der Summe unter dem Diagramm an. Die Punkte bilden ein Dreieck mit der Spitze bei 7 – wie genau folgen die Balken nach 100 Würfen, wie genau nach 1.000?

</TryThis>

**Zweites Beispiel: Spielkarten.** Wechsle oben das Beispiel zu _Spielkarten_. Jetzt ziehst du eine Karte aus einem gut gemischten Stapel mit 52 Karten, legst sie zurück und mischst neu, sodass jeder Zug unabhängig ist. Das Raster zeigt den ganzen Stapel – Farben als Zeilen, Werte als Spalten –, und jede Karte hat die Wahrscheinlichkeit 1/52. Durch Abzählen der günstigen Karten erhältst du die Wahrscheinlichkeit, z. B. 13/52 = 1/4 für ein Herz.

<TryThis>

- Wähle **rote Karte oder ein König**. Zähle die günstigen Karten im Raster: 26 rote Karten plus 4 Könige wären 30, aber die beiden roten Könige gehören zu beiden Gruppen, also werden sie einmal abgezogen: 26 + 4 − 2 = 28, und 28/52 = 7/13. Passt das markierte Raster dazu?
- Wähle **Ass** und ziehe **100** Karten. Wie weit liegt die relative Häufigkeit von 1/13 ≈ 7,7 % entfernt? Drücke dann **Zurücksetzen** und ziehe zehnmal **1.000** Karten, um 10.000 Züge zu erreichen. Der schattierte Bereich besagt, dass etwa 95 % solcher Häufigkeiten nach 100 Zügen innerhalb von ±5,2 Prozentpunkten um 1/13 liegen, nach 10.000 Zügen aber innerhalb von ±0,5. Passt dein Durchlauf dazu?

</TryThis>

**Drittes Beispiel: Münzen.** Wechsle zu _Münzen_. Wirf drei faire Münzen gemeinsam und notiere die Reihenfolge, z. B. KKZ (K = Kopf, Z = Zahl). Alle 2<sup>3</sup> = 8 Folgen sind gleich wahrscheinlich, das Raster listet sie auf, und du zählst die günstigen wie bei den Würfeln. Vorsicht bei der „Anzahl Kopf“: Sie kann 0, 1, 2 oder 3 sein, aber diese vier Werte sind _nicht_ gleich wahrscheinlich – 2-mal Kopf geht als KKZ, KZK oder ZKK, 0-mal Kopf dagegen nur als ZZZ.

<TryThis>

- _Münzen:_ Wähle **genau 2-mal Kopf**. Zähle die markierten Folgen: 3 von 8, die Wahrscheinlichkeit ist also 3/8 – nicht 1/4, obwohl es vier mögliche Kopf-Anzahlen gibt. Warum sind die Kopf-Anzahlen nicht gleich wahrscheinlich?
- _Münzen:_ Wähle **mindestens 1-mal Kopf** und wirf **1.000**-mal. Im Raster fehlt nur eine Folge (ZZZ), die Wahrscheinlichkeit ist also 1 − 1/8 = 7/8. Stelle dann die Anzahl der Münzen auf 4: Wie ändert sich die Wahrscheinlichkeit?

</TryThis>

## Ergebnisse abzählen

Sind alle Ergebnisse gleich wahrscheinlich, ist die Wahrscheinlichkeit eines Ereignisses A die Anzahl der günstigen Ergebnisse geteilt durch die Anzahl aller möglichen Ergebnisse. Bei zwei Würfeln gibt es 36 davon:

<Formula tex={String.raw`P(A) = \frac{|A|}{|\Omega|} = \frac{\text{günstige}}{\text{mögliche}}, \qquad P(\text{Summe ist } 7) = \frac{6}{36} = \frac{1}{6}`} />

Manchmal ist es einfacher zu zählen, was _nicht_ passiert. Das ist die Gegenwahrscheinlichkeit, und sie liefert das Ergebnis für „mindestens eine Sechs“ von oben:

<Formula tex={String.raw`P(\text{nicht } A) = 1 - P(A), \qquad P(\text{mind. eine Sechs}) = 1 - \left(\tfrac{5}{6}\right)^2 = \tfrac{11}{36}`} />

Ein Experiment liefert dagegen die _relative Häufigkeit_: Das Ereignis trat bei _n_ Würfen _k_-mal ein. Mit immer mehr Würfen pendelt sie sich bei der Wahrscheinlichkeit ein (Gesetz der großen Zahlen):

<Formula tex={String.raw`h_n(A) = \frac{k}{n} \;\longrightarrow\; P(A) \quad (n \to \infty)`} />

Der schattierte Bereich im Diagramm ist der Bereich, in dem etwa 95 % solcher relativen Häufigkeiten liegen. Er wird mit 1/√n schmaler.

**Fazit:** Eine Wahrscheinlichkeit lässt sich durch Abzählen bestimmen, ohne einen einzigen Würfel zu werfen. Das Experiment ersetzt die Rechnung nicht – es bestätigt sie, und je mehr Würfe du machst, desto näher kommen sich beide. Dieselbe Form kehrt im Zentralen Grenzwertsatz wieder, wo Summen vieler Würfel eine Glockenkurve bilden.
