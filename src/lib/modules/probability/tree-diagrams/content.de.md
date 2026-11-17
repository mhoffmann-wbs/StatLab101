<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Viele Zufallsvorgänge laufen in zwei Stufen ab: Zuerst entscheidet etwas, zu welcher Gruppe ein Fall gehört, dann hängt
das Ergebnis von der Gruppe ab. Die Besucher eines Onlineshops kommen über die Suche, über soziale Medien oder über den
Newsletter, und jeder Kanal hat seine eigene Kaufquote. Ein **Baumdiagramm** zeichnet das als Äste: Die erste
Verzweigung ist der Kanal, die zweite ist Kauf oder kein Kauf. Zwei Fragen beantworten sich dann fast von selbst: Welcher
Anteil aller Besucher kauft? Und wenn du weißt, dass jemand gekauft hat, über welchen Kanal kam diese Person
wahrscheinlich?

<Simulation />

Folge einem Pfad von der Wurzel bis zu einem Blatt und **multipliziere** die Wahrscheinlichkeiten an seinen Ästen. Die
Suche bringt 50 % der Besucher, und 4 % davon kaufen, also nehmen 50 % × 4 % = 2 % aller Besucher den Pfad „Suche,
Kauf“. Mehrere Pfade können im selben Ergebnis enden: Für den Gesamtanteil der Käufer **addierst** du die Pfade, die auf
„Kauf“ enden. Hier sind das 2 % + 0,3 % + 1,6 % = 3,9 %. Der Mosaikplot zeigt dieselbe Summe als Fläche: Jede Spalte ist so
breit wie der Anteil ihres Kanals, der orange Teil ist so hoch wie seine Kaufquote, und die orange Gesamtfläche ist die
Kaufquote insgesamt.

Am leichtesten liest du den Baum mit **natürlichen Häufigkeiten**. Stell dir 1.000 Besucher vor: 500 kommen über die
Suche und 20 davon kaufen, 300 kommen über soziale Medien und 3 kaufen, 200 kommen über den Newsletter und 16 kaufen.
Das ergibt 39 Käufer. Lies den Baum nun rückwärts: Von diesen 39 Käufern kamen 16 über den Newsletter, also etwa 41 %,
obwohl der Newsletter nur 20 % der Besucher bringt. Diese Umkehrung ist der [Satz von Bayes](../bayes/) in Aktion.

<TryThis>

- Lass die Voreinstellungen und finde im Baum die drei Pfade, die auf „Kauf“ enden. Multipliziere entlang jedes
  Pfads und addiere sie. Erhältst du das P(Kauf) aus dem Kasten unter dem Mosaikplot?
- Stelle den Regler **Kaufquote, Newsletter** auf 0 %. Die Newsletter-Spalte im Mosaikplot verliert ihren orangen Teil,
  und P(Kauf) sinkt. Wer bleibt jetzt unter den Käufern übrig, und was passiert mit P(Newsletter | Kauf)?
- Erhöhe den Regler **Anteil Newsletter** und sieh zu, wie die beiden anderen Anteile proportional schrumpfen. Steigt
  oder sinkt P(Kauf), und warum, wenn man bedenkt, dass der Newsletter die höchste Kaufquote hat?
- Setze alle drei Kaufquoten auf denselben Wert, zum Beispiel 5 %. P(Kauf) ist dann genau dieser Wert, egal wie die
  Anteile aussehen, und der Anteil jedes Kanals an den Käufern entspricht seinem Anteil an den Besuchern. Warum?
- Drücke ein paarmal auf **Neuer Zufallslauf** und vergleiche die simulierten Käuferzahlen mit den Werten in Klammern.
  Die Zahlen schwanken, aber die Reihenfolge der Kanäle unter den Käufern ändert sich selten.

</TryThis>

## Von den Pfaden zu den Formeln

Das Multiplizieren entlang eines Pfads ist die Multiplikationsregel der bedingten Wahrscheinlichkeit: Die
Wahrscheinlichkeit, den zweiten Ast zu erreichen, ist die Wahrscheinlichkeit des ersten Asts mal die bedingte
Wahrscheinlichkeit auf dem zweiten.

<Formula tex={String.raw`P(A_i \cap B) = P(A_i)\cdot P(B \mid A_i)`} />

Wenn die erste Verzweigung jeden Fall genau einmal abdeckt (die Ereignisse A₁, A₂, A₃ schließen sich aus und sind
zusammen sicher), kann B nur über einen dieser Pfade eintreten. Sie zu addieren ist der **Satz von der totalen
Wahrscheinlichkeit**:

<Formula tex={String.raw`P(B) = \sum_i P(A_i)\cdot P(B \mid A_i)`} />

Zur Kontrolle: Die Wahrscheinlichkeiten der Äste, die von einem Knoten ausgehen, ergeben zusammen 1, und alle Blätter
zusammen ebenfalls. Den Baum rückwärts zu lesen heißt, einen Pfad durch die Summe aller Pfade zu teilen, die im selben
Ergebnis enden:

<Formula tex={String.raw`P(A_i \mid B) = \frac{P(A_i)\cdot P(B \mid A_i)}{P(B)}`} />

**Fazit:** Im Baum multiplizierst du entlang eines Pfads und addierst über Pfade, die im selben Ergebnis enden. Die
totale Wahrscheinlichkeit eines Ergebnisses ist ein gewichteter Mittelwert seiner bedingten Wahrscheinlichkeiten,
gewichtet mit der Größe jeder Gruppe. Teilst du einen Pfad durch diese Summe, erhältst du die Rückwärtssicht, und die
kann ganz anders aussehen als die Vorwärtssicht.
