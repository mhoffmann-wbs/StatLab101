<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Wie gut ist ein Button, eine Anzeige oder eine neue Bezahlseite? Die wahre Klick- oder Conversion-Rate kennst du nie. Du siehst nur ein paar Besucher und wie viele davon konvertiert haben. Eine Rate ist eine Zahl zwischen 0 und 1, also braucht dein Wissen darüber eine Verteilung, die genau auf diesem Intervall lebt. Das ist die **Beta-Verteilung** Beta(α, β).

Lies α − 1 als die Erfolge und β − 1 als die Misserfolge, die du schon gesehen hast. Beta(1, 1) heißt: keine Ahnung, jede Rate ist gleich plausibel. Beta(11, 91) entspricht 10 Conversions bei 100 Besuchern: Die Kurve konzentriert sich um 10 %. Je größer α + β, desto mehr Belege stehen hinter der Kurve und desto schmaler wird sie.

Forme unten die Kurve mit α und β und lass dann Daten eintreffen. Die Besucher konvertieren mit einer verborgenen wahren Rate. Nach jedem Stapel wird die Kurve zum **Posterior** (durchgezogen), deine Ausgangskurve, der **Prior**, bleibt gestrichelt stehen.

<Simulation />

<TryThis>

- Drücke nacheinander die Formen-Buttons: Flach, U-förmig, Glocke, Schief, J-förmig. Bei welchen Werten von α und β entsteht ein U, bei welchen ein J? (Tipp: Vergleiche sie mit 1.)
- Setze α = β = 1 und drücke einmal **100 Besucher beobachten**. Aus der flachen Kurve wird ein Hügel. Wo liegt seine Mitte, und wie passt sie zur beobachteten Rate bei „Bisherige Daten“?
- Drücke weiter **100 Besucher beobachten**. Sieh zu, wie das 95-%-Intervall schrumpft und die Stärke α + β wächst. Schrumpft das Intervall nach 1.000 Besuchern noch genauso schnell wie nach den ersten 100?
- Starte mit **Glocke 10 / 10**, die fest an 50 % glaubt, und setze die wahre Rate auf 12 %. Wie viele Besucher braucht es, bis der Mittelwert des Posteriors unter 20 % liegt? Wiederhole das mit **Flach 1 / 1**. Wie stark bremst ein starker Prior das Lernen?
- Wähle α = β = 0,5 (**U-förmig**) und schau auf den Modus. Warum staut sich die Kurve bei 0 % und 100 %?
- Setze die wahre Rate auf 12 %, drücke **Daten zurücksetzen**, dann **Neuer Zufallslauf** und **10 Besucher beobachten**. Enthält das 95-%-Intervall nach 10 Besuchern immer die wahre Rate? Und nach 100?

</TryThis>

## Die Form und ihre Kennzahlen

Die Dichte ist eine Potenz von x mal eine Potenz von 1 − x. Die Konstante, die die Gesamtfläche auf 1 bringt, ist die Beta-Funktion B(α, β):

<Formula tex={String.raw`f(x) \propto x^{\alpha-1}(1-x)^{\beta-1}, \qquad 0 \le x \le 1`} />

Mittelwert und Standardabweichung ergeben sich direkt aus α und β:

<Formula tex={String.raw`\mathrm{E}[X] = \frac{\alpha}{\alpha+\beta}, \qquad \mathrm{SD}[X] = \sqrt{\frac{\alpha\beta}{(\alpha+\beta)^2(\alpha+\beta+1)}}`} />

Sind α und β beide größer als 1, hat die Kurve genau einen Gipfel (den Modus) bei

<Formula tex={String.raw`\frac{\alpha-1}{\alpha+\beta-2}`} />

Sind α und β beide kleiner als 1, ist die Kurve U-förmig und staut sich bei 0 und 1. Ist nur eines von beiden kleiner als 1, ist sie J-förmig.

## Aus Daten lernen

Angenommen, du beobachtest s Conversions und f Nicht-Conversions. Beta-Prior und Binomialdaten passen zusammen wie Schloss und Schlüssel: Der Posterior ist wieder eine Beta-Verteilung, die Anzahlen werden einfach addiert.

<Formula tex={String.raw`\text{Beta}(\alpha,\beta) \;\longrightarrow\; \text{Beta}(\alpha+s,\; \beta+f)`} />

Diese Eigenschaft heißt **Konjugiertheit**. Deshalb kann [Bayessches A/B-Testen](../../ab-testing/bayesian-ab/) seinen Wissensstand nach jedem Besucher allein durch Addition aktualisieren. Das schattierte 95-%-Intervall vom 2,5-%- bis zum 97,5-%-Quantil des Posteriors ist ein **Glaubwürdigkeitsintervall**: Gegeben Prior und Daten liegt die Rate mit 95 % Wahrscheinlichkeit darin. Das ist eine direkte Aussage über die Rate, anders als beim [Konfidenzintervall](../../inference/confidence-intervals/), das das Verfahren beschreibt.

**Fazit:** Beta(α, β) ist eine Kurve für eine unbekannte Rate zwischen 0 und 1, bei der α − 1 und β − 1 wie frühere Erfolge und Misserfolge wirken. Ihr Mittelwert ist α/(α + β), und sie wird schmaler, wenn α + β wächst. Neue Daten aktualisieren sie durch einfache Addition, Beta(α + s, β + f), und das 95-%-Intervall des Ergebnisses zeigt dir, wie sicher du sein kannst.
