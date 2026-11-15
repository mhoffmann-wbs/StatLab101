<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Im [Poisson-Modul](../poisson/) hast du Kunden pro Minute gezählt. Betrachte dieselben zufälligen Ankünfte nun
von der anderen Seite: Statt zu zählen, misst du die **Wartezeit zwischen zwei Kunden**. Treten Ereignisse
unabhängig mit konstanter durchschnittlicher Rate λ auf, folgen diese Abstände einer
**Exponentialverteilung** mit Mittelwert 1/λ.

Die meisten Abstände sind kurz, wenige sind sehr lang, deshalb startet das Histogramm bei null hoch und fällt
glatt ab. Eine weitere Besonderheit: Der Prozess hat **kein Gedächtnis**. Hast du schon eine Weile gewartet,
sieht die restliche Wartezeit genauso aus wie eine frische.

Stelle unten die Rate und die Anzahl der Ankünfte ein, vergleiche die simulierten Abstände mit der
theoretischen Kurve und probiere die Gedächtnislosigkeit selbst aus.

<Simulation />

<TryThis>

- Verdopple λ von **2** auf **4**. Was passiert mit dem mittleren Abstand und mit der Form des Histogramms?
  Prüfe die Theoriespalte: Folgt der Mittelwert 1/λ?
- Vergleiche **Mittelwert und Median** der Abstände. Warum ist der Median kleiner? Schau dir den langen rechten
  Ausläufer an.
- Setze λ = **2** und t auf **1** Minute, also das Doppelte des mittleren Abstands von 0,5 Minuten. Welcher
  Anteil der Abstände ist länger? Vergleiche mit e<sup>−2</sup> ≈ 13,5 %.
- Setze s = **1** und sieh dir das zweite Histogramm an. Die restlichen Wartezeiten sehen wieder aus wie die
  ursprüngliche Exponentialkurve. Wie verhält sich die mittlere restliche Wartezeit zu einer frischen
  Wartezeit von 1/λ? Probiere andere Werte für s.
- Nimm **n = 20** und drücke mehrmals **Neuer Zufallslauf**, nimm dann **n = 2.000**. Wie stark schwanken
  Stichprobenmittel und Form des Histogramms jeweils?
- Stell dir vor, du kommst zu einem zufälligen Zeitpunkt an die Theke. Der Abstand, in den du hineinfällst, ist
  im Schnitt etwa **doppelt** so lang wie ein typischer Abstand, weil lange Abstände mehr Zeit überdecken.
  Trotzdem beträgt deine restliche Wartezeit im Schnitt weiterhin 1/λ. Warum passen beide Tatsachen zusammen?

</TryThis>

## Die Formeln hinter der Kurve

T sei die Wartezeit zwischen zwei Ankünften. Dichte und Wahrscheinlichkeit, länger als t zu warten, sind

<Formula tex={String.raw`f(t) = \lambda e^{-\lambda t}, \qquad P(T > t) = e^{-\lambda t}, \qquad t \ge 0`} />

Mittelwert, Standardabweichung und Median sind

<Formula tex={String.raw`E[T] = \frac{1}{\lambda}, \qquad \operatorname{sd}(T) = \frac{1}{\lambda}, \qquad \text{Median} = \frac{\ln 2}{\lambda} \approx \frac{0{,}69}{\lambda}`} />

Die Verteilung ist gedächtnislos:

<Formula tex={String.raw`P(T > s + t \mid T > s) = P(T > t)`} />

Dass du schon s Minuten gewartet hast, sagt dir nichts darüber, wie lange du noch wartest. Exponentiell verteilte Wartezeit und Poisson-Anzahl sind zwei Sichtweisen auf denselben Prozess: Abstände
mit Mittelwert 1/λ ergeben im Schnitt λ Ankünfte pro Minute.

**Fazit:** Die Abstände zwischen unabhängigen zufälligen Ankünften mit Rate λ sind exponentialverteilt:
Mittelwert und Standardabweichung 1/λ, Median etwa 0,69/λ, viele kurze und wenige lange Abstände – und kein
Gedächtnis dafür, wie lange du schon gewartet hast.
