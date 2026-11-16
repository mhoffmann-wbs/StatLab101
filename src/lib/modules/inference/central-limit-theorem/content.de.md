<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein einzelner Wert aus einer Grundgesamtheit kann fast überall landen. Der Mittelwert einer Stichprobe ist deutlich zahmer: Hohe und niedrige Werte gleichen sich aus, die Mittelwerte sammeln sich also um den Mittelwert μ der Grundgesamtheit – und zwar umso enger, je größer die Stichprobe ist.

Überraschend ist die Form. Ob die Grundgesamtheit flach ist, schief oder zwei Gipfel hat: Die Mittelwerte von Stichproben gleicher Größe n häufen sich immer in derselben Glockenkurve. Wähle eine Grundgesamtheit und ein n und sammle Stichprobenmittelwerte.

<Simulation />

**Gesprächsdauer.** Das zweite Beispiel arbeitet mit Summen. Eine Hotline bearbeitet in einer Schicht n Anrufe, und jeder dauert eine schiefe, zufällige Zeit (im Mittel 6 Minuten). Die Gesamtdauer der Schicht ist die Summe von n solchen Anrufen. Wegen S = n·X̄ gilt der Zentrale Grenzwertsatz auch für Summen: Die Summe ist näherungsweise normalverteilt mit Mittelwert nμ und Streuung σ√n. Wechsle zu **Gesprächsdauer** und sieh, wie gut das bei der Frage „Überschreitet die Schichtsumme T?“ funktioniert.

<TryThis>

- Wähle **Schief** und ziehe für n = 1, 2, 5 und 30 jeweils 1.000 Stichproben. Bei n = 1 geben die Mittelwerte einfach die Grundgesamtheit wieder. Ab welchem n sieht das Histogramm halbwegs symmetrisch aus? Beobachte, wie die Schiefe der Mittelwerte gegen 0 geht.
- Wähle **Zweigipfelig** mit n = 2 und ziehe 1.000 Stichproben: Du siehst drei Hügel (zweimal niedrig, einmal je eins, zweimal hoch). Probiere nun n = 30. Wo sind die Hügel geblieben?
- Wähle **Ein Würfel** mit n = 2. Das Histogramm ist ein Dreieck: 7 ist die wahrscheinlichste Augensumme zweier Würfel, und der Mittelwert ist die Summe geteilt durch 2. Probiere dann n = 30.
- Vergleiche bei beliebiger Grundgesamtheit und n = 5 die „Std.-abw. der Mittelwerte“ mit σ / √n. Setze dann n = 100: Die Streuung sollte etwa 4,5-mal kleiner sein als bei n = 5.
- _Gesprächsdauer:_ Setze n = 1 und T = 0,25 Stunden (15 Minuten) und simuliere 1.000 Schichten. Die Normalnäherung für P(S &gt; T) und der simulierte Anteil weichen deutlich voneinander ab, denn ein einzelner Anruf ist weit von normal entfernt. Probiere nun n = 40 mit T = 4,5 Stunden: Wie nah kommen sich die beiden Zahlen?
- _Gesprächsdauer:_ Starte mit n = 40 und T = 4,5 Stunden und verdopple dann beides (n = 80, T = 9 Stunden). Bleibt P(S &gt; T) gleich? Vergleiche die erwartete Summe, die Streuung σ√n und die Lage von T dazu. Schau dann auf σ/√n: Der Durchschnittsanruf wird verlässlicher, die Summe dagegen breiter.
- Schalte die Normalkurve aus und an. Wo passt sie gut, und wo liegt sie bei der schiefen Grundgesamtheit mit n = 5 daneben?

</TryThis>

## Der Satz

Ziehe n unabhängige Werte aus einer Grundgesamtheit mit Mittelwert μ und Standardabweichung σ (beide endlich). Für großes n ist der Stichprobenmittelwert näherungsweise normalverteilt:

<Formula tex={String.raw`\bar{X} \;\approx\; \mathcal{N}\!\left(\mu,\; \frac{\sigma^2}{n}\right), \qquad \text{SE}(\bar{X}) = \frac{\sigma}{\sqrt{n}}`} />

Für Summen lautet dieselbe Aussage:

<Formula tex={String.raw`S_n = X_1 + \dots + X_n \;\approx\; \mathcal{N}\!\left(n\mu,\; n\sigma^2\right)`} />

Die Summe hat den Mittelwert nμ und die Standardabweichung σ√n: Ihre Streuung wächst mit √n, während die Streuung des Mittelwerts S/n mit 1/√n schrumpft.

Das Zentrum μ und die Streuung σ / √n stimmen für jedes n (beim Ziehen mit Zurücklegen). Nur die Glockenform ist eine Näherung, die mit n besser wird. Die Normalkurve im Diagramm verwendet genau diese beiden Zahlen.

Zwei Dinge sagt der Satz nicht. Die Daten selbst werden nicht normalverteilt: Die Grundgesamtheit bleibt, wie sie ist, nur die Verteilung des _Mittelwerts_ ändert sich. Und was „groß“ heißt, hängt von der Grundgesamtheit ab: Symmetrische sind schon nach wenigen Werten fast normal, eine stark schiefe braucht deutlich mehr.

## Fazit

Stichprobenmittelwerte sind näherungsweise normalverteilt mit Mittelwert μ und Standardfehler σ / √n – egal, wie die Grundgesamtheit aussieht. Deshalb funktionieren z-Test und t-Test auch bei Daten, die alles andere als normal sind, etwa beim Umsatz pro Nutzer, wo die meisten nichts ausgeben und wenige viel: Mit genügend Nutzern verhält sich der Durchschnitt wie eine normalverteilte Größe.
