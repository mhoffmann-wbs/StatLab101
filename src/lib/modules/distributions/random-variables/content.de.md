<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Wenn du würfelst, bekommst du eine Seite, aber noch keine Zahl, mit der du rechnen kannst. Eine **Zufallsvariable**
schließt diese Lücke: Sie ordnet jedem Ergebnis eines Zufallsexperiments eine Zahl zu. Nennen wir sie X. Beim Würfel
ist X die Augenzahl, beim Los der Gewinn in Euro.

Die **Verteilung** von X listet die möglichen Werte mit ihren Wahrscheinlichkeiten auf. Wo würden die Balken im
Gleichgewicht liegen, wenn sie Gewichte auf einem Lineal wären? Dieser Punkt ist der **Erwartungswert** E[X]. Er ist
der Durchschnitt auf lange Sicht: Wenn du das Spiel immer wieder spielst, nähert sich der Durchschnitt aller Ergebnisse
diesem Wert. Er muss kein Wert sein, den X wirklich annehmen kann, und beim Würfel ist er es auch nicht.

Die Balken unten kannst du ziehen. Forme die Verteilung um, drücke die Spielknöpfe und sieh, wo der Durchschnitt deiner
Runden landet.

<Simulation />

<TryThis>

- Fairer Würfel: E[X] ist 3,5, aber keine Seite zeigt 3,5. Spiele ein paar Mal 1 Runde, dann 10.000 Runden. Welche
  Zahlen siehst du, und was macht der Durchschnitt?
- Wechsle zum **Gezinkten Würfel**. Wohin ist das Dreieck gewandert, und warum? Ziehe die Wahrscheinlichkeit der 1 nach
  oben und beobachte den Schwerpunkt.
- Wähle **Los**. Der erwartete Gewinn ist negativ, aber spiele ein paar Mal 100 Runden: Wie oft sieht der
  durchschnittliche Gewinn positiv aus? Und nach 10.000 Runden?
- Lege bei **Eigene Verteilung** ungefähr die Hälfte der Wahrscheinlichkeit auf 0 und die andere Hälfte auf 10.
  Schiebe sie danach ganz auf die mittleren Werte 4, 5 und 6. E[X] ist beide Male fast gleich. Was passiert mit der
  Standardabweichung und mit der Breite des Bands unter der Achse?
- Drücke **10.000 spielen** und vergleiche die dünnen orangen Markierungen mit den Balken. Setze dann zurück und spiele
  nur 10 Runden: Wie gut passen die Markierungen jetzt zu den Balken?
- Schau dir das Liniendiagramm bei mehreren Läufen mit 10 und mit 10.000 Runden an. Ab wie vielen Runden bleibt der
  Durchschnitt nahe an der gestrichelten Linie?

</TryThis>

## Schwerpunkt und Streuung

Der Erwartungswert addiert jeden Wert, gewichtet mit seiner Wahrscheinlichkeit:

<Formula tex={String.raw`E[X] = \sum_x x \cdot P(X = x)`} />

Die **Varianz** ist der erwartete quadrierte Abstand zu E[X]. Die **Standardabweichung** bringt sie zurück auf die
Einheit von X:

<Formula tex={String.raw`\mathrm{Var}(X) = \sum_x \bigl(x - E[X]\bigr)^2 \cdot P(X = x), \qquad \mathrm{sd}(X) = \sqrt{\mathrm{Var}(X)}`} />

<Formula inline tex={String.raw`E[X] = \tfrac{1}{6}(1 + 2 + \dots + 6) = 3{,}5`} /> beim fairen Würfel. Beim Los
mit einem Preis von 2 € ist der erwartete Gewinn E[X] − 2, denn der Preis ist in jeder Runde ein fester Betrag.

Der Durchschnitt der Ergebnisse, die du tatsächlich gespielt hast, der **Stichprobenmittelwert**, ist selbst zufällig.
Sein Abstand zu E[X] schrumpft mit der Zahl der Runden. Das ist das **Gesetz der großen Zahlen**: Mit genug Runden ist
der Stichprobenmittelwert praktisch E[X]. Kurze Läufe können weit danebenliegen – das Los zeigt das deutlich.

**Fazit:** Eine Zufallsvariable gibt Ergebnissen Zahlen, und E[X] ist der Schwerpunkt ihrer Verteilung und der Wert, auf
den sich der Durchschnitt vieler Runden einpendelt, auch wenn keine einzelne Runde ihn zeigen kann. Die
Standardabweichung sagt, wie weit einzelne Runden typischerweise davon entfernt landen.
