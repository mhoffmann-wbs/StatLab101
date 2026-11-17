<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Zwei Zahlen werden ständig verwechselt, dabei beantworten sie zwei verschiedene Fragen. Die **Standardabweichung** (SD) fragt: Wie unterschiedlich sind die einzelnen Werte? Der **Standardfehler** (SE) fragt: Wie genau kenne ich den Durchschnitt?

Ein Pizzadienst hat 5.000 Bestellungen ausgeliefert. Meist dauert es etwa eine halbe Stunde, manchmal aber deutlich länger. Du kannst nur eine Stichprobe davon ansehen. Die SD einer Stichprobe beschreibt, wie stark einzelne Lieferungen schwanken, und das wird nicht kleiner, wenn du mehr Bestellungen anschaust. Du schätzt sie nur zuverlässiger. Der SE beschreibt, wie stark sich der Stichprobenmittelwert ändern würde, wenn du eine neue Stichprobe ziehst, und er schrumpft mit wachsender Stichprobe.

<Simulation />

<TryThis>

- Stelle n = 10 ein und drücke mehrmals auf **1 Stichprobe ziehen**. Der breite orange Balken (±1 SD) deckt immer einen großen Teil der Punkte ab. Der schmale blaue Balken (±1 SE) ist viel kürzer. Welcher der beiden zeigt dir, wie weit einzelne Lieferungen vom Durchschnitt entfernt sind?
- Drücke bei n = 10 auf **500 Stichproben ziehen**. Vergleiche die SD der Stichprobenmittelwerte mit σ / √n und mit dem mittleren s. Welche Zahl passt zur Breite des Histogramms?
- Stelle n auf 100 und dann auf 1.000 und ziehe jeweils 500 Stichproben. Das mittlere s bleibt nahe bei σ, aber das Histogramm der Stichprobenmittelwerte wird immer schmaler. Was sagt dir das über die beiden Zahlen?
- Suche n = 20 und n = 80 im Diagramm unten. Mit viermal so vielen Daten halbiert sich der SE. Wie viel mehr Daten brauchst du, um ihn auf ein Zehntel zu drücken?
- Stelle n = 2 ein und schau auf das mittlere s. Es liegt etwas unter σ, und einzelne Werte von s springen stark. Was passiert mit dieser Streuung, wenn n wächst?

</TryThis>

## Fehlerbalken: Sag, was sie zeigen

Ein Diagramm mit Fehlerbalken ist nur lesbar, wenn dabeisteht, was die Balken sind. Dieselben Daten ergeben sehr unterschiedliche Balken: ±1 SD ist breit und zeigt, wie stark die Werte streuen. ±1 SE ist schmal und zeigt, wie genau der Mittelwert bestimmt ist. Ein Balkendiagramm mit SE-Balken kann so aussehen, als überlappten sich die Gruppen kaum, obwohl die Einzelwerte fast vollständig überlappen. Schreibe daher immer in die Bildunterschrift, ob die Balken SD oder SE (oder ein Konfidenzintervall) sind.

Der SE ist außerdem der Baustein für Konfidenzintervalle und Tests. Ein 95-%-Intervall für den Mittelwert ist grob x̄ ± 1,96 · SE, und viele Teststatistiken sind eine geschätzte Differenz geteilt durch ihren SE.

## Wichtige Formeln

Die SD einer Stichprobe beschreibt die Streuung der Einzelwerte:

<Formula tex={String.raw`s = \sqrt{\frac{\sum_{i=1}^{n}(x_i-\bar{x})^2}{n-1}}`} />

Der Standardfehler des Mittelwerts nutzt sie, geteilt durch die Wurzel aus der Stichprobengröße:

<Formula tex={String.raw`\text{SE}(\bar{x}) = \frac{\sigma}{\sqrt{n}} \approx \frac{s}{\sqrt{n}}`} />

σ ist meist unbekannt, deshalb setzt du in der Praxis s ein. Die Formel setzt unabhängige Beobachtungen voraus.

## Fazit

Die SD beschreibt die Daten und schrumpft nicht mit n. Der SE beschreibt den Mittelwert und schrumpft mit √n: Mit viermal so vielen Daten halbiert er sich. Wenn du einen Fehlerbalken siehst, frage dich, welcher von beiden es ist.
