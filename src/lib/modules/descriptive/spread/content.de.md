<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Zwei Städte können dieselbe Durchschnittstemperatur haben und trotzdem ein ganz anderes Klima: die eine ganzjährig mild,
die andere mit eisigen Wintern und heißen Sommern. Der Mittelwert kann die beiden nicht unterscheiden. Du brauchst eine
Zahl dafür, wie weit die Werte typischerweise vom Mittelwert entfernt liegen.

Unten wird der Abstand jedes Tages zum Mittelwert in ein Quadrat verwandelt: Ein Tag mit 3 Minuten Abstand bekommt ein
Quadrat von 3 × 3, ein Tag mit 6 Minuten Abstand ein viermal so großes. Die **Varianz** ist die mittlere Fläche dieser
Quadrate, die **Standardabweichung** die Seitenlänge eines Quadrats mit dieser mittleren Fläche.

<Simulation />

<TryThis>

- Ziehe den ganz rechten Punkt noch weiter nach rechts. Wie stark ändern sich Spannweite, Standardabweichung und
  Varianz, und welche Größe reagiert am stärksten? Achte darauf, wie groß dieses eine Quadrat wird.
- Drücke **Auseinanderziehen (×1,5)**. Die Standardabweichung wird mit 1,5 multipliziert. Mit welchem Faktor ändert sich
  die Varianz? Drücke danach zweimal **Zusammenrücken (×⅔)**.
- Entferne Punkte, bis nur noch zwei übrig sind, und ziehe sie auf denselben Wert. Wie groß sind Standardabweichung und
  Varianz jetzt, und warum?
- Sieh dir die Summe der Abweichungen in der Tabelle an und verschiebe dann einen beliebigen Punkt. Warum ist die Summe
  immer 0, und warum taugt sie deshalb nicht als Maß für die Streuung?
- Wechsle zwischen dem Teilen durch n − 1 und durch n. Bei 10 Tagen ist der Unterschied klein. Entferne Punkte, bis nur
  noch zwei oder drei übrig sind: Wie groß ist er jetzt?

</TryThis>

## Von Abweichungen zur Standardabweichung

Stichprobenvarianz und Standardabweichung sind

<Formula tex={String.raw`s^2 = \frac{\sum_{i=1}^{n} (x_i - \bar{x})^2}{n-1}, \qquad s = \sqrt{s^2}`} />

Jeder Summand (xᵢ − x̄)² ist die Fläche eines Quadrats. Das Quadrieren macht alle Abweichungen positiv, sodass sich Werte
unterhalb und oberhalb des Mittelwerts nicht mehr aufheben (die einfachen Abweichungen summieren sich immer genau zu 0),
und es gibt weit entfernten Punkten viel mehr Gewicht: der doppelte Abstand ergibt die vierfache Fläche. Deshalb kann ein
einzelner Extremwert die Varianz dominieren.

Die Varianz hat die quadrierte Einheit (Minuten²) und ist schwer zu deuten. Die Wurzel bringt dich zurück zu Minuten: s ist
die Seite des „mittleren Quadrats“ und beschreibt, wie weit die Werte typischerweise vom Mittelwert entfernt liegen.

Warum n − 1? Die Abweichungen werden von x̄ aus gemessen, das selbst aus denselben Daten berechnet wird, und sind daher
etwas kleiner als die Abweichungen vom wahren Mittelwert. Das Teilen durch n − 1 statt n gleicht das aus, wenn die Daten
eine Stichprobe sind. Die Version für die Grundgesamtheit teilt durch n.

## Fazit

Die Standardabweichung hat die ursprüngliche Einheit und sagt, wie weit die Werte typischerweise vom Mittelwert entfernt
liegen. Sie reagiert empfindlich auf Extremwerte, weil das Quadrieren weit entfernten Punkten viel Gewicht gibt.
