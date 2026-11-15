<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Schau dir die Form deiner Daten an, bevor du irgendetwas ausrechnest. Zwei Datensätze können denselben Mittelwert und
dieselbe Standardabweichung haben und trotzdem ganz anders aussehen – dann kann ein einzelner „typischer Wert“ in die
Irre führen.

Unten werden die täglichen Besucher eines Onlineshops in vier verschiedenen Formen simuliert. Alle vier sind so gebaut,
dass sie denselben Mittelwert (500) und dieselbe Standardabweichung (150) haben. Nur die Form ändert sich.

<Simulation />

<TryThis>

- Wähle **Normalverteilt** und vergleiche Mittelwert und Median in der Tabelle. Wechsle dann zu **Rechtsschief**. Welcher
  Wert ist jetzt größer, und warum zieht der lange rechte Ausläufer den Mittelwert in diese Richtung?
- Wähle **Zwei Gipfel**. Der Mittelwert liegt bei 500 – aber an wie vielen Tagen liegen die Besucherzahlen in der Nähe
  davon? Ist der Mittelwert hier ein „typischer“ Wert?
- Klicke bei n = 5.000 durch alle vier Formen. Mittelwert und Standardabweichung ändern sich kaum. Was sagt dir das
  darüber, was die Standardabweichung beschreiben kann und was nicht?
- Vergleiche den IQR mit der Standardabweichung über die Formen hinweg. Bei welcher Form ist die mittlere Hälfte der
  Daten im Verhältnis zur Standardabweichung am breitesten?
- Stelle n auf 20 und drücke ein paarmal auf **Stichprobe ziehen**. Wie sicher erkennst du die Form? Geh dann auf 5.000:
  Wie gut folgt das Histogramm der Kurve?

</TryThis>

## Mitte, Streuung und Form messen

Mittelwert und Stichproben-Standardabweichung sind

<Formula tex={String.raw`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i, \qquad s = \sqrt{\frac{1}{n-1}\sum_{i=1}^{n} (x_i - \bar{x})^2}`} />

Der Mittelwert wird von Extremwerten mitgezogen, der **Median** (der mittlere Wert der sortierten Daten) nicht. Der
**IQR** (der Abstand zwischen dem 25. und dem 75. Perzentil) beschreibt die Streuung der mittleren Hälfte der Daten.
Die Asymmetrie fasst die **Schiefe** in einer Zahl zusammen: das mittlere kubierte standardisierte Abweichungsmaß.

<Formula tex={String.raw`g_1 = \frac{\frac{1}{n}\sum_{i=1}^{n} (x_i - \bar{x})^3}{\left(\frac{1}{n}\sum_{i=1}^{n} (x_i - \bar{x})^2\right)^{3/2}}`} />

Sie liegt bei symmetrischen Formen um 0, ist positiv, wenn der lange Ausläufer nach rechts zeigt, und negativ, wenn er
nach links zeigt. Die rechtsschiefe Form hat hier eine theoretische Schiefe von 2. Bei solchen Formen liegt der
Mittelwert über dem Median. Bei einer symmetrischen Form fallen Mittelwert und Median zusammen – aber wie die Form mit
zwei Gipfeln zeigt, macht das den Mittelwert noch nicht zu einem typischen Wert. Die angezeigte Schiefe ist die
Stichprobenversion und schwankt deshalb von Stichprobe zu Stichprobe, besonders bei kleinem n.

## Fazit

Zeichne deine Daten immer. Mittelwert und Standardabweichung allein können ganz verschiedene Formen verbergen, und bei
schiefen Daten beschreibt oft der Median einen typischen Tag besser als der Mittelwert.
