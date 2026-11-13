<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

„Die durchschnittliche Ladezeit beträgt 600 ms“ klingt gut – und verschweigt den einen Besuch von hundert, der
mehrere Sekunden wartet. Web-Teams berichten deshalb **Perzentile**: Das 90. Perzentil (p90) ist die Ladezeit,
unter der 90 % der Besuche liegen, das 99. (p99) die, unter der 99 % liegen.

Bewege den Regler und sieh zu, wie die Schwelle durch 200 simulierte Seitenaufrufe wandert. Alles, was schneller
ist als die Schwelle, ist blau, der Rest orange. Der Boxplot darunter fasst dieselben Daten durch ihre
**Quartile** zusammen.

<Simulation />

<TryThis>

- Stelle p auf **50**. Das ist der Median: Etwa die Hälfte der Besuche ist schneller. Lies den Wert in der Anzeige
  ab und vergleiche ihn mit der Tabelle.
- Welches Perzentil markiert die schnellsten 10 % der Besuche? Welches die langsamsten 1 %? Sieh dir das
  kumulierte Diagramm an: Woran erkennst du, dass die langsamsten 1 % über eine lange Strecke der Achse verteilt
  sind?
- Stelle p auf **99** und wechsle zwischen **20** und **2.000** Besuchen; drücke jeweils ein paar Mal auf **Neuer
  Zufallslauf**. Wie viele der 20 Besuche sind langsamer als p99? Wie stark springt p99 von Lauf zu Lauf im
  Vergleich zu 2.000 Besuchen?
- Lies Q1 und Q3 am Boxplot ab und berechne den IQR selbst. Vergleiche mit der Tabelle. Vergleiche dann Mittelwert
  und Median: Welcher ist größer, und warum?

</TryThis>

## Vom Anteil zum Wert

Das **p-Quantil** ist der Wert, unter dem ein Anteil p der Daten liegt. Perzentile sind Quantile in Prozent: Das 90. Perzentil ist das 0,9-Quantil. Quartile teilen die sortierten Daten in vier gleich große Teile:

<Formula tex={String.raw`Q_1 = x_{0{,}25}, \qquad \text{Median} = x_{0{,}5}, \qquad Q_3 = x_{0{,}75}`} />

Bei sortierten Werten x₍₀₎ ≤ … ≤ x₍ₙ₋₁₎ liegt das p-Quantil an der Position (n − 1)·p. Fällt sie zwischen zwei
Werte, wird linear dazwischen interpoliert (Standard in NumPy):

<Formula tex={String.raw`h = (n-1)\,p, \qquad x_p = x_{(\lfloor h \rfloor)} + (h - \lfloor h \rfloor)\,\bigl(x_{(\lfloor h \rfloor + 1)} - x_{(\lfloor h \rfloor)}\bigr)`} />

Andere Software legt die Position etwas anders fest, deshalb können kleine Stichproben leicht abweichende Quartile
liefern. Der **Quartilsabstand** (IQR) ist die Breite der mittleren Hälfte der Daten:

<Formula tex={String.raw`\text{IQR} = Q_3 - Q_1`} />

Genau das zeichnet der Boxplot: Die Box reicht von Q1 bis Q3, der Strich darin markiert den Median. Die Whisker
reichen hier vom kleinsten bis zum größten Wert; wie man Extremwerte gesondert behandelt, zeigt das Modul zu
Ausreißern. Das kumulierte Diagramm zeigt dieselbe Idee von der anderen Seite: Ein Perzentil liest man an der
Kurve vom Anteil auf der senkrechten Achse zum Wert auf der waagerechten ab.

Perzentile kleiner Stichproben sind instabil. Bei 20 Werten liegt p99 zwischen den beiden größten, ein einziger
langsamer Besuch entscheidet also über das Ergebnis.

**Merke:** Ein Perzentil sagt dir, unter welchem Wert ein bestimmter Anteil der Daten liegt. Bei schiefen Daten wie
Ladezeiten beschreiben Median, Quartile und obere Perzentile typische und langsame Fälle viel besser als der
Mittelwert – doch je extremer das Perzentil, desto mehr Daten brauchst du, um es verlässlich zu schätzen.
