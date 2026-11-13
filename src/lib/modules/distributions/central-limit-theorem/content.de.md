<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein einzelner Wert aus einer Grundgesamtheit kann fast überall landen. Der Mittelwert einer Stichprobe ist deutlich zahmer: Hohe und niedrige Werte gleichen sich aus, die Mittelwerte sammeln sich also um den Mittelwert μ der Grundgesamtheit – und zwar umso enger, je größer die Stichprobe ist.

Überraschend ist die Form. Ob die Grundgesamtheit flach ist, schief oder zwei Gipfel hat: Die Mittelwerte von Stichproben gleicher Größe n häufen sich immer in derselben Glockenkurve. Wähle eine Grundgesamtheit und ein n und sammle Stichprobenmittelwerte.

<Simulation />

<TryThis>

- Wähle **Schief** und ziehe für n = 1, 2, 5 und 30 jeweils 1.000 Stichproben. Bei n = 1 geben die Mittelwerte einfach die Grundgesamtheit wieder. Ab welchem n sieht das Histogramm halbwegs symmetrisch aus? Beobachte, wie die Schiefe der Mittelwerte gegen 0 geht.
- Wähle **Zweigipfelig** mit n = 2 und ziehe 1.000 Stichproben: Du siehst drei Hügel (zweimal niedrig, einmal je eins, zweimal hoch). Probiere nun n = 30. Wo sind die Hügel geblieben?
- Wähle **Ein Würfel** mit n = 2. Das Histogramm ist ein Dreieck: 7 ist die wahrscheinlichste Augensumme zweier Würfel, und der Mittelwert ist die Summe geteilt durch 2. Probiere dann n = 30.
- Vergleiche bei beliebiger Grundgesamtheit und n = 5 die „Std.-abw. der Mittelwerte“ mit σ / √n. Setze dann n = 100: Die Streuung sollte etwa 4,5-mal kleiner sein als bei n = 5.
- Schalte die Normalkurve aus und an. Wo passt sie gut, und wo liegt sie bei der schiefen Grundgesamtheit mit n = 5 daneben?

</TryThis>

## Der Satz

Ziehe n unabhängige Werte aus einer Grundgesamtheit mit Mittelwert μ und Standardabweichung σ (beide endlich). Für großes n ist der Stichprobenmittelwert näherungsweise normalverteilt:

<Formula tex={String.raw`\bar{X} \;\approx\; \mathcal{N}\!\left(\mu,\; \frac{\sigma^2}{n}\right), \qquad \text{SE}(\bar{X}) = \frac{\sigma}{\sqrt{n}}`} />

Das Zentrum μ und die Streuung σ / √n stimmen für jedes n (beim Ziehen mit Zurücklegen). Nur die Glockenform ist eine Näherung, die mit n besser wird. Die Normalkurve im Diagramm verwendet genau diese beiden Zahlen.

Zwei Dinge sagt der Satz nicht. Die Daten selbst werden nicht normalverteilt: Die Grundgesamtheit bleibt, wie sie ist, nur die Verteilung des _Mittelwerts_ ändert sich. Und was „groß“ heißt, hängt von der Grundgesamtheit ab: Symmetrische sind schon nach wenigen Werten fast normal, eine stark schiefe braucht deutlich mehr.

## Fazit

Stichprobenmittelwerte sind näherungsweise normalverteilt mit Mittelwert μ und Standardfehler σ / √n – egal, wie die Grundgesamtheit aussieht. Deshalb funktionieren z-Test und t-Test auch bei Daten, die alles andere als normal sind, etwa beim Umsatz pro Nutzer, wo die meisten nichts ausgeben und wenige viel: Mit genügend Nutzern verhält sich der Durchschnitt wie eine normalverteilte Größe.
