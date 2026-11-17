<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Du setzt in jeder Runde 1 €. Mit Wahrscheinlichkeit p gewinnst du einen Euro, sonst verlierst du einen, dein Kontostand steigt oder fällt also pro Runde um 1.
Diese wackelnde Linie ist eine **Irrfahrt** (Random Walk). Dazu kommen zwei Haltepunkte: Du hörst auf, wenn du pleite bist (**Ruin**)
oder wenn du dein Ziel erreichst. Die Frage ist einfach: Wie oft kommst du ans Ziel, bevor du pleitegehst?

Selbst ein völlig faires Spiel (p = ½) ist zu einem weit entfernten Ziel nicht freundlich. Mit 10 € Startkapital und dem Ziel 200 €
muss die Irrfahrt 190 Schritte nach oben schaffen, bevor sie 10 Schritte fällt, und das passiert nur mit Wahrscheinlichkeit
10/200 = 5 %. Kommt ein winziger Vorteil der Bank dazu, etwa bei Rot im europäischen Roulette (p = 18/37 ≈ 48,6 %), verschwindet die Chance fast ganz.
Jeder einzelne Einsatz sieht beinahe fair aus, aber ein kleiner Vorteil, der sich über Hunderte Runden wiederholt, summiert sich auf, genau wie beim Gesetz der großen Zahlen.

<Simulation />

<TryThis>

- Lass die Roulette-Voreinstellung (Start 10 €, Ziel 20 €) und drücke **1.000 Spiele spielen**. Welcher Anteil erreicht 20 €? Die exakte Chance liegt bei etwa 36,8 %, nicht bei den 50 % eines fairen Spiels. Ist der Abstand zwischen deinem Ergebnis und dem exakten Wert klein?
- Drücke **Faire Münze**. Jetzt ist die exakte Chance Start / Ziel. Spiele 1.000 Spiele und vergleiche den Anteil mit der schwarzen Markierung. Erhöhe dann das Ziel auf 100 und spiele erneut. Wie ändert sich die Chance?
- Gehe zurück zu **Roulette (Rot)**, stelle das Ziel auf 200 und drücke **1.000 Spiele spielen**. Wie viele Spiele erreichen das Ziel? Sieh dir die Kurve unten an: Wie viel niedriger liegt deine p-Kurve bei 200 € als die gestrichelte Linie des fairen Spiels?
- Drücke ein paar Mal **1 Spiel spielen** und beobachte die dunkle Linie. Warum dauert ein Pfad manchmal viel länger als die durchschnittliche Rundenzahl, bis er endet?
- Schiebe p bei Start 10 € und Ziel 20 € von 40 % bis 60 %. Wie schnell ändert sich die Chance um 50 % herum? Setze den Haken bei **Logarithmische y-Achse**, um dir weit entfernte Ziele anzusehen.

</TryThis>

**Warum „Irrfahrt“?** Nach jeder Runde macht dein Kontostand einen Schritt nach oben oder unten. Die erwartete Änderung pro Einsatz ist
der Erwartungswert einer Zufallsvariable, die mit Wahrscheinlichkeit p den Wert +1 und sonst −1 annimmt: 2p − 1. Beim Roulette sind das
−1/37 ≈ −0,027 € pro Runde. In einem fairen Spiel ist er genau 0, und trotzdem wirst du mit Wahrscheinlichkeit 1 − Start / Ziel ruiniert.
Kein Trend heißt nicht, dass du jedes beliebige Ziel erreichst, sondern nur, dass du im Mittel nicht wegdriftest.

Hast du ein festes Budget und nur ein Ziel, schlägt **mutiges Spiel** (mehr Einsatz pro Runde) in einem Spiel mit Nachteil das **vorsichtige Spiel**,
weil weniger Runden dem Nachteil weniger Zeit zum Wirken lassen. Hier beträgt jeder Einsatz 1 €, das ist die vorsichtige Variante.

## Die wichtigsten Formeln

Mit r = (1 − p) / p ist die Chance, vom Startkapital s aus das Ziel N vor dem Ruin zu erreichen,

<Formula tex={String.raw`P(\text{Ziel } N) = \begin{cases} \dfrac{s}{N} & p = \tfrac12 \\[2ex] \dfrac{1 - r^{s}}{1 - r^{N}} & \text{sonst} \end{cases}`} />

und die erwartete Rundenzahl bis zum Ende des Spiels ist

<Formula tex={String.raw`E[\text{Runden}] = \begin{cases} s\,(N - s) & p = \tfrac12 \\[2ex] \dfrac{s}{1-2p} - \dfrac{N}{1-2p}\,P(\text{Ziel } N) & \text{sonst} \end{cases}`} />

Beide Balken in der Simulation vergleichen deine simulierten Ergebnisse mit diesen exakten Werten.

**Fazit.** Eine Irrfahrt mit kleinem Trend landet fast sicher an einem Ort, obwohl jeder einzelne Schritt ein Münzwurf ist. Ein faires Spiel gibt dir die
Zielchance Start / Ziel. Ein kleiner Nachteil schrumpft diese Chance mit wachsendem Ziel dramatisch, einfach weil du so viele Schritte machst.
