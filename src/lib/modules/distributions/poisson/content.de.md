<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Kunden treten zu zufälligen Zeitpunkten an die Theke eines Cafés. Niemand stimmt sich ab, trotzdem kommen im
Schnitt jede Minute etwa gleich viele. Zählt man solche **unabhängigen Ereignisse mit konstanter
durchschnittlicher Rate** in einem festen Zeitraum, erhält man eine **Poisson-Verteilung** – beschrieben durch
eine einzige Zahl: die mittlere Rate λ.

Unten stellst du λ ein, siehst Kunden auf einer Zeitleiste eintreffen und beobachtest, wie sich die Anzahl pro
Minute zu einer Verteilung aufbaut.

<Simulation />

Die Simulation hat ein zweites Beispiel, **Fußballtore** (oben im Panel umschaltbar). Auch Tore fallen zu zufälligen Zeitpunkten mit ungefähr
konstanter Rate, und etwa 2,8 pro Spiel ist ein typischer Durchschnitt, der hier voreingestellt ist. Spiele einzelne Spiele, um die Tore auf einer
Zeitleiste über 90 Minuten zu sehen, oder spiele gleich eine ganze Saison. Achte darauf, dass der Anteil torloser Spiele e^(−λ) beträgt und dass
ab und zu torreiche Spiele vorkommen, obwohl der Schnitt unter drei bleibt. Die Zahlen sind eine typische Rate, keine Daten einer bestimmten Liga.

Ein drittes Beispiel, **Website-Anfragen pro Sekunde**, macht daraus Kapazitätsplanung. Anfragen erreichen einen Server unabhängig voneinander mit einer
durchschnittlichen Rate von λ pro Sekunde, und der Server schafft C davon pro Sekunde. Jede Sekunde mit mehr als C Anfragen ist überlastet, das
passiert mit der Wahrscheinlichkeit P(X > C). Probiere aus, was nötig ist, um überlastete Sekunden auf eine pro Tag zu drücken: Die Kapazität, die du
zusätzlich zu λ brauchst, also die Reserve, wächst mit √λ und nicht mit λ. Stark ausgelastete Server brauchen daher im Verhältnis weniger Reserve als kleine.

<TryThis>

- Stelle λ auf **0,5** und drücke **1.000 Minuten simulieren**. Wie viele Minuten bleiben ungefähr leer? Ist die
  Form symmetrisch? Setze dann λ auf **15**: Wie sieht die Form jetzt aus?
- Vergleiche **simulierten Mittelwert und simulierte Varianz** mit λ für ein paar verschiedene Werte, nachdem du
  mehrere tausend Minuten simuliert hast. Bleiben die beiden Zahlen nah beieinander?
- Schalte bei λ = **3** den Rechner auf P(X ≥ k) und setze k = 6. Wie oft kommen innerhalb einer Minute sechs oder
  mehr Kunden? Erhöhe λ auf **4**: Was passiert mit dieser Wahrscheinlichkeit – und würdest du eine zweite
  Barista einplanen?
- Drücke bei λ = **3** auf **Abspielen** und beobachte die Zeitleiste. Die mittlere Rate ändert sich nie – warum
  bleiben dann manche Minuten ganz leer, während andere sechs oder mehr Kunden bringen?
- _Fußballtore:_ Lass λ = 2,8 und spiele eine Saison mit 306 Spielen. Wie viele Spiele enden torlos, und wie nah liegt dieser Anteil an e^(−λ)?
- _Fußballtore:_ Spiele ein paar einzelne Spiele und schau auf die Zeitleiste. Fallen die Tore in gleichmäßigen Abständen oder ballen sie sich? Vergleiche dann den Anteil der Spiele mit 5 oder mehr Toren mit der Theorie.
- _Website-Anfragen:_ Lass λ = 20 und drücke **Kapazität für ≤ 1 überlastete Sekunde pro Tag setzen**. Wie viel Reserve über λ ist dafür nötig? Erhöhe dann λ auf **80**, also das Vierfache an Verkehr: Wächst die Reserve auf das Vierfache oder nur auf etwa das Doppelte (√4)?
- _Website-Anfragen:_ Setze C = 30 und drücke **1 Stunde simulieren**. Wie viele Sekunden sind überlastet, und wie nah liegt das an 86.400 · P(X > C), auf eine Stunde heruntergerechnet?
</TryThis>

## Die Formel hinter den Balken

Die Wahrscheinlichkeit für genau k Ankünfte in einer Minute ist

<Formula tex={String.raw`P(X = k) = \frac{\lambda^k\, e^{-\lambda}}{k!}, \qquad k = 0, 1, 2, \dots`} />

Mittelwert und Varianz einer Poisson-Verteilung sind dieselbe Zahl:

<Formula tex={String.raw`E[X] = \operatorname{Var}(X) = \lambda`} />

Deshalb liegen simulierter Mittelwert und simulierte Varianz oben so nah beieinander. Bei kleinem λ häuft sich die
Verteilung nahe null und ist rechtsschief; bei großem λ wird sie fast glockenförmig. Die Wartezeit zwischen zwei
Kunden ist die andere Seite desselben Prozesses: Sie folgt einer **Exponentialverteilung** mit Mittelwert 1/λ
Minuten – genau so zeichnet die Zeitleiste die Ankünfte.

Streuen Zählungen unabhängiger Ereignisse deutlich stärker, als Mittelwert = Varianz erlaubt, sind die Ereignisse
wahrscheinlich nicht unabhängig oder die Rate ist nicht konstant – ein nützlicher Check für echte Daten.

**Fazit:** Treten Ereignisse unabhängig mit konstanter mittlerer Rate λ auf, ist die Anzahl pro Zeitraum
Poisson-verteilt mit Mittelwert und Varianz λ – und allein der Zufall der Ankunftszeiten erzeugt ruhige und
stressige Phasen.
