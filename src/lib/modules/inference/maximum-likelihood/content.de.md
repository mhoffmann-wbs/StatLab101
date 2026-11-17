<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Eine Kaffeemaschine soll 250 ml einfüllen, und du hast 12 Messungen. Welchen Mittelwert würdest du für die Maschine
vermuten? Wahrscheinlichkeit läuft meist in eine Richtung: Du legst den Parameter fest und fragst, wie wahrscheinlich
ein bestimmtes Ergebnis ist. Die **Likelihood** dreht das um. Sie benutzt dieselbe Formel, aber jetzt sind die Daten
fest und der Parameter ist veränderlich: Wie plausibel ist jeder Kandidat angesichts dessen, was du gesehen hast?

Für eine einzelne Messung sagt dir die Normalverteilungsdichte, wie gut ein Kandidat-Mittelwert passt. Für alle 12
zusammen multiplizierst du diese Dichten. Der Kandidat mit dem größten Produkt, bei dem deine Daten also am
**wahrscheinlichsten** sind, ist der **Maximum-Likelihood-Schätzer**.

Verschiebe unten den Kandidaten μ. Die senkrechten Linien sind die Dichten der einzelnen Messungen, und die Likelihood
ist ihr Produkt. Ziehe an den Punkten, um die Daten zu verändern.

<Simulation />

<TryThis>

- Schiebe **Kandidat μ** von ganz links nach ganz rechts und beobachte die Linien. Bei welchem Kandidaten ist das
  Produkt der Linienlängen am größten? Vergleiche mit dem Wert von **μ̂** in der Tabelle.
- Stelle **Kurve unten** auf **Likelihood**. Die Kurve ist eine Glocke, die an beiden Enden winzig wird. Wechsle dann
  zu **Log-Likelihood**. Was ändert sich an der Form, und was bleibt gleich, nämlich die Lage des Gipfels?
- Ziehe einen einzelnen Punkt weit nach rechts. Das Maximum wandert mit. Um wie viel, verglichen mit der Änderung des
  Mittelwerts der Daten? Vergleiche nun **μ̂** mit **Mittelwert der Daten x̄**.
- Ziehe alle Punkte eng zusammen und dann weit auseinander. Verändert sich die Form der Log-Likelihood-Kurve? Warum
  nicht? Bei bekanntem σ gehen nur x̄ und n in Lage und Breite ein, die Streuung der Punkte nicht.
- Vergleiche das **Intervall mit ℓ ≥ Max − 1,92** mit **x̄ ± 1,96·σ/√n**. Für einen Normalverteilungs-Mittelwert mit
  bekanntem σ sind sie dasselbe Intervall.
- Drücke ein paar Mal **Neue Stichprobe**. Der Gipfel landet jedes Mal woanders, aber seine Breite bleibt gleich.
  Warum?

</TryThis>

## Warum Logarithmen

Die Likelihood unabhängiger Messungen ist ein Produkt von Dichten:

<Formula tex={String.raw`L(\mu) = \prod_{i=1}^{n} f(x_i \mid \mu)`} />

Jeder Faktor ist klein, also schrumpft das Produkt schnell. Bei 12 Messungen liegt es schon bei etwa 10⁻¹⁹, und bei
einigen Tausend fällt es unter das, was ein Computer speichern kann (es läuft nach 0 unter). Der Logarithmus löst das
Problem: Er macht aus dem Produkt eine Summe, die stabil und einfacher zu handhaben ist. Da der Logarithmus steigt,
bleibt der Gipfel an derselben Stelle.

<Formula tex={String.raw`\ell(\mu) = \log L(\mu) = \sum_{i=1}^{n} \log f(x_i \mid \mu)`} />

Für eine Normalverteilung mit bekanntem σ heißt Maximieren von ℓ, die Summe der quadrierten Abstände zu μ zu
minimieren. Die Lösung ist der Mittelwert:

<Formula tex={String.raw`\hat\mu = \arg\max_\mu \, \ell(\mu) = \bar{x}`} />

Andere Modelle liefern andere Ergebnisse. Für einen Anteil ist der Schätzer der Erfolgsanteil k/n.

## Wie sicher ist die Schätzung?

Die **Krümmung** am Gipfel zeigt, wie genau die Schätzung ist. Ein spitzer Gipfel bedeutet: Verschiebst du den Kandidaten
ein Stück, verlierst du viel Log-Likelihood, die Daten legen den Parameter also fest. Ein flacher Gipfel bedeutet, dass
viele Werte die Daten ungefähr gleich gut erklären. Mehr Daten machen die Kurve steiler und den Gipfel schmaler. Die
Werte von μ, deren Log-Likelihood höchstens 1,92 unter dem Maximum liegt, bilden ein ungefähres 95-%-Intervall. Diese
Schranke ist die Hälfte von 3,84, dem 95-%-Quantil der χ²-Verteilung mit einem Freiheitsgrad. Hier stimmt sie genau mit
dem bekannten x̄ ± 1,96·σ/√n überein.

Viele Verfahren nutzen diese Idee. Die logistische Regression wird per Maximum Likelihood angepasst, und die
bayesianische Sicht im Bayesschen A/B-Test multipliziert die Likelihood mit einer A-priori-Verteilung.

**Fazit:** Die Likelihood fragt, wie gut jeder Parameterwert deine Daten erklärt. Der Wert, an dem die Log-Likelihood ihren
Gipfel hat, ist der Maximum-Likelihood-Schätzer, für einen Normalverteilungs-Mittelwert also x̄, und wie spitz der Gipfel ist,
zeigt dir, wie genau er ist.
