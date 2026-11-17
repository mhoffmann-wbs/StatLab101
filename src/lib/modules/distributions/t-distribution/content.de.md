<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Würdest du die wahre Standardabweichung σ kennen, wäre ein Stichprobenmittel geteilt durch seinen Standardfehler σ/√n exakt normalverteilt. In der Praxis kennst du σ nicht. Du setzt die Standardabweichung s deiner eigenen Stichprobe ein, und s schwankt von Stichprobe zu Stichprobe. Eine kleine Stichprobe unterschätzt σ manchmal deutlich, und dann schießt der Quotient in die Höhe. Das Ergebnis sieht weiterhin wie eine Glocke aus, hat aber **schwerere Ränder**: Extreme Werte treten häufiger auf, als die Normalverteilung sagt. Das ist die **t-Verteilung**, die William Gosset, ein Brauer bei Guinness, unter dem Namen „Student" veröffentlicht hat.

Unten werden Stichproben der Größe n aus einer normalverteilten Grundgesamtheit mit μ = 0 und σ = 1 gezogen. Jede Stichprobe liefert einen z-Wert (mit der bekannten σ) und einen t-Wert (mit ihrem eigenen s). Starte mit n = 5 und vergleiche den schattierten Rand der t-Kurve mit den 5 %, die die Normalkurve verspricht.

<Simulation />

<TryThis>

- Lass n = 5 und lies im Theorie-Kasten ab: Wie groß ist P(|T| &gt; 1,96)? Drücke dann ein paar Mal **1.000 Stichproben ziehen**. Pendelt sich der Anteil mit |t| &gt; 1,96 bei dieser Zahl ein, während der Anteil mit |z| &gt; 1,96 bei etwa 5 % bleibt?
- Stell n auf 2, also df = 1. Wie breit muss das Intervall sein, um 95 % der t-Werte einzufangen? Schau auf den kritischen Wert und darauf, wie viele t-Werte außerhalb von ±6 liegen.
- Erhöhe n schrittweise auf 10, 20 und 30. Beobachte, wie der kritische Wert in der Tabelle gegen 1,96 sinkt und die t-Kurve mit der Normalkurve verschmilzt. Ab welchem n wäre dir der Unterschied egal?
- Wähle n = 10 und ziehe mehrere tausend Stichproben. Der kritische Wert beträgt 2,26, ein 95-%-Intervall x̄ ± 1,96·s/√n wäre also zu schmal. Bei etwa welchem Anteil der Stichproben würde es den wahren Mittelwert μ verfehlen?
- Vergleiche die Histogramme von t und z bei n = 3. Beide sind um 0 zentriert. Was unterscheidet sich: die Mitte, die Breite oder die Ränder?

</TryThis>

## Die t-Statistik und ihr kritischer Wert

Standardisierst du ein Stichprobenmittel mit der geschätzten Standardabweichung, erhältst du

<Formula tex={String.raw`T = \frac{\bar{X} - \mu}{S/\sqrt{n}} \sim t_{n-1}`} />

Die t-Verteilung hat einen Parameter, die Freiheitsgrade df = n − 1 (einer geht für die Schätzung des Mittelwerts beim Berechnen von s „verloren"). Sie ist symmetrisch um 0 und nähert sich mit wachsendem df der Standardnormalverteilung. Für ein 95-%-Konfidenzintervall nimmst du statt 1,96 den kritischen Wert t<sub>0,975; n−1</sub>:

<Formula tex={String.raw`\bar{x} \;\pm\; t_{0.975,\,n-1}\cdot \frac{s}{\sqrt{n}}`} />

Dieselben kritischen Werte gelten bei t-Tests: Eine Teststatistik ist auf dem 5-%-Niveau signifikant, wenn |t| größer ist als t<sub>0,975; df</sub>.

**Fazit:** Schätzt du σ aus einer kleinen Stichprobe, macht die zusätzliche Unsicherheit in s extreme standardisierte Mittelwerte wahrscheinlicher, als die Normalkurve sagt. Die t-Verteilung berücksichtigt das mit schwereren Rändern, daher müssen Intervalle breiter sein (2,26 statt 1,96 bei n = 10, 12,71 bei n = 2). Ab etwa n = 30 ist der Unterschied klein, und für große n verschwindet er.
