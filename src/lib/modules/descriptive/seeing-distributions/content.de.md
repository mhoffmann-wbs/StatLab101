<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

500 Zahlen kannst du nicht auf einmal lesen, also stellst du sie grafisch dar. Doch jede Grafik trifft
Entscheidungen für dich: Ein Histogramm muss festlegen, wie breit seine Balken sind, eine glatte Dichtekurve, wie
glatt sie ist, und ein Boxplot behält nur fünf Zahlen. Entscheidest du anders, erzählen dieselben Daten eine andere
Geschichte.

Unten siehst du die Antwortzeiten zweier Webserver. Server A beantwortet die Hälfte der Anfragen aus einem schnellen
Cache und die andere Hälfte aus einer langsameren Datenbank. Bei Server B gibt es keine solche Aufteilung. Probiere
zuerst das Histogramm aus und vergleiche dann beide Server in vier verschiedenen Ansichten.

<Simulation />

<TryThis>

- Mit Server A und der anfänglichen Klassenbreite von 30 ms siehst du zwei Gipfel. Erhöhe die Klassenbreite auf 150 ms: Was
  bleibt von ihnen übrig? Geh jetzt auf 5 ms herunter. Welche Balken zeigen die Form, welche nur den Zufall?
- Stell die Klassenbreite auf 80 ms und schiebe **Start der Klassen** langsam von 0 auf 75 ms. Die Daten ändern
  sich nicht – das Bild auch nicht?
- Schiebe die Bandbreite h auf 150 ms, dann auf 3 ms. Setze den Haken bei **Wahre Dichte zeigen** und suche das h,
  das am besten passt. Klicke dann auf **Faustregeln verwenden**: Wie nah kommt die Regel heran?
- Stell n auf 50 und setze den Haken bei **Einzelne Hügel zeigen**. Die Dichtekurve ist die Summe aus einer
  kleinen Glocke pro Anfrage. Was passiert mit den Glocken, wenn du h veränderst?
- Schau dir unter **Gleiche Daten, vier Ansichten** die Boxplots an: Server A und Server B sehen fast gleich aus,
  und die Tabelle bestätigt das. Wechsle jetzt zum Streifendiagramm, zum Violinplot und zur ECDF. Wo siehst du die
  zwei Gipfel von Server A? Wie sieht ein Gipfel in der ECDF aus, und wie die Lücke dazwischen?
- Stell das Histogramm auf Server B, n auf 50 und die Klassenbreite auf 10 ms und klicke ein paarmal auf
  **Neuer Zufallslauf**. Scheint Server B manchmal auch mehrere Gipfel zu haben?

</TryThis>

## Balken und Hügel

Ein **Histogramm** teilt die Achse in Klassen der Breite w und zählt die Werte in jeder Klasse. Damit die Balken zu
einer Dichtekurve passen, ist die Höhe die Anzahl geteilt durch n·w; so haben alle Balken zusammen die Fläche 1:

<Formula tex={String.raw`\text{Höhe eines Balkens} = \frac{\text{Werte in der Klasse}}{n \cdot w}`} />

Eine **Kerndichteschätzung** (KDE) ersetzt jeden Wert durch eine kleine Normalverteilungsglocke mit der
Standardabweichung h, der **Bandbreite**, und addiert sie. φ ist die Dichte der Standardnormalverteilung:

<Formula tex={String.raw`\hat f(x) = \frac{1}{n\,h} \sum_{i=1}^{n} \varphi\!\left(\frac{x - x_i}{h}\right)`} />

Ein kleines w oder h zeigt jedes zufällige Zittern, ein großes glättet echte Merkmale weg. Zwei verbreitete
Faustregeln wählen sie aus den Daten: die Freedman–Diaconis-Regel für die Klassenbreite und die Scott-Regel für
die Bandbreite (s ist die Standardabweichung):

<Formula tex={String.raw`w = 2\,\text{IQR}\cdot n^{-1/3}, \qquad h = s \cdot n^{-1/5}`} />

Beide Regeln gehen von einer recht einfachen Form mit einem Gipfel aus. Bei zwei Gipfeln glättet die Scott-Regel
eher etwas zu stark – nimm sie also als Startpunkt, nicht als Antwort.

Ein **Boxplot** zeigt nur Q1, den Median, Q3 und die Whisker. Sehr unterschiedliche Formen können diese Zahlen
teilen, so wie Server A und B. Ein **Streifendiagramm** zeigt jeden einzelnen Wert, ein **Violinplot** ist eine
gespiegelte Dichteschätzung, und die **ECDF** (empirische Verteilungsfunktion) zeigt den Anteil der Werte bis zu
jeder Stelle. Die ECDF braucht weder Klassenbreite noch Bandbreite: Ein Gipfel ist dort, wo sie steil ansteigt,
eine Lücke dort, wo sie flach verläuft.

**Fazit:** Bevor du einer Kennzahl vertraust, schau dir die Daten auf mehr als eine Art an. Probiere mehrere
Klassenbreiten und Bandbreiten aus, und lass den Boxplot nicht das einzige Bild sein – zwei Gipfel kann er nicht
zeigen.
