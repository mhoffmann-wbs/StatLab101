<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Der Zentrale Grenzwertsatz sagt: Die Summe vieler kleiner, unabhängiger Effekte wird glockenförmig. Doch vieles in der Welt addiert sich nicht, sondern multipliziert sich: Eine Firma wächst jedes Jahr um einige Prozent, eine Datei wird um einen Faktor komprimiert, ein Einkommen steigt mit jeder Gehaltserhöhung. Ein Produkt zufälliger Faktoren ist nicht normalverteilt. Es ist schief, kann nie unter null fallen, und einige extreme Werte ziehen einen langen Schwanz nach rechts.

Der Trick: Nimm den Logarithmus, dann wird das Produkt zur Summe, denn log(a·b) = log a + log b. Eine Summe vieler kleiner Effekte ist normalverteilt, also ist der Logarithmus des Produkts normalverteilt, und das Produkt selbst heißt log-normalverteilt.

Starte mit einem Kapital von 100. In jeder Periode wächst es um einen zufälligen Prozentsatz zwischen −g und +g, im Mittel also weder nach oben noch nach unten. Wähle die Schwankung g und die Anzahl der Perioden k und simuliere 2.000 Pfade. Vergleiche dann das mittlere Diagramm (die Werte) mit dem unteren (ihre Logarithmen).

<Simulation />

<TryThis>

- Nimm die Voreinstellung (g = 20 %, k = 20) und simuliere. Schau auf das Histogramm der Endwerte: Mittelwert und Median sind nicht gleich. Welcher ist größer, und in welche Richtung zeigt der lange Schwanz?
- Lies „Anteil unter dem Startwert“ ab. Das Wachstum jeder Periode ist fair, im Mittel 0 %, und der Mittelwert bleibt nahe 100. Warum enden trotzdem die meisten Pfade unter 100?
- Setze k = 1: Die Endwerte sind noch fast flach verteilt, und das Log-Histogramm ist nicht glockenförmig. Erhöhe k schrittweise (5, 20, 50). Ab wann sieht das Log-Histogramm wie die Normalkurve aus?
- Lass k = 20 und erhöhe die Schwankung g von 10 % auf 50 %. Wie driften Mittelwert und Median auseinander, und was passiert mit dem Anteil der Pfade unter 100?
- Setze bei den Pfaden den Haken bei „Logarithmische y-Achse“. Auf dieser Achse ist eine konstante Wachstumsrate eine Gerade, und die Pfade streuen gleichmäßig statt wild aufzufächern. Vergleiche mit der linearen Achse.

</TryThis>

## Mittelwert, Median und der typische Wert

Ist Y normalverteilt mit Mittelwert μ und Standardabweichung σ, dann ist X = e^Y log-normalverteilt mit den Parametern μ und σ (beide auf der Log-Skala):

<Formula tex={String.raw`Y = \ln X \sim \mathcal{N}(\mu, \sigma^2), \qquad X = e^{Y}`} />

Daraus ergeben sich Median und Mittelwert:

<Formula tex={String.raw`\text{Median}(X) = e^{\mu}, \qquad \mathbb{E}[X] = e^{\mu + \sigma^2/2}`} />

Der Mittelwert ist immer größer als der Median, und zwar um den Faktor e^(σ²/2); die Lücke wächst mit σ. Einige riesige Werte ziehen den Mittelwert nach oben, der Median dagegen ist der Wert, unter dem die Hälfte der Beobachtungen bleibt. Deshalb beschreibst du typische Werte log-normalverteilter Daten (Einkommen, Hauspreise, Antwortzeiten, Dateigrößen, Umsatz pro Kunde) besser mit dem Median oder dem geometrischen Mittel e^(Mittelwert der Logarithmen), das e^μ schätzt, als mit dem arithmetischen Mittel.

Das erklärt auch die Simulation: Jeder Faktor hat den Mittelwert genau 1, also bleibt der Mittelwert der Endwerte nahe 100. Der Median ist aber e^μ, und μ ist leicht negativ, denn ein Minus von 20 % schmerzt mehr, als ein Plus von 20 % nützt (0,8 · 1,2 = 0,96). Deshalb enden die meisten Pfade unter dem Mittelwert.

Wenn du solche Daten auswertest, logarithmiere zuerst. Viele Verfahren, die eine Glockenform erwarten, etwa t-Tests, Konfidenzintervalle und Regression, funktionieren auf der Log-Skala deutlich besser, wo die Daten ungefähr normalverteilt sind. Ein Q-Q-Plot der Logarithmen ist ein guter Weg, das zu prüfen.

**Fazit.** Summen vieler kleiner Effekte ergeben eine Normalverteilung, Produkte eine Log-Normalverteilung. Der Logarithmus macht aus dem Produkt wieder eine Summe. Log-normalverteilte Daten sind rechtsschief, der Mittelwert liegt über dem Median: Beschreibe den typischen Wert mit dem Median und werte auf der Log-Skala aus.
