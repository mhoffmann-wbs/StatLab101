<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Wirf eine faire Münze zehnmal und du bekommst leicht siebenmal Kopf – einen Anteil von 70 %. Wirf sie
tausendmal und der Anteil liegt fast sicher nahe bei 50 %. Das **Gesetz der großen Zahlen** besagt, dass
der Durchschnitt vieler unabhängiger Wiederholungen der wahren Wahrscheinlichkeit immer näher kommt.

<Simulation />

<TryThis>

- Drücke **Abspielen** und beobachte die ersten 20 Würfe. Wie weit entfernt sich die Linie anfangs von p?
- Starte ein paar Mal einen **neuen Zufallslauf**. Ist der Anfang jedes Mal anders? Und das Ende?
- Stelle p auf 0,9. Ist die Linie ruhiger oder unruhiger als bei p = 0,5? Achte auf die Breite des schattierten Bereichs.
- Schalte die logarithmische Achse aus. Warum wirkt die Annäherung auf einer linearen Skala viel weniger dramatisch?

</TryThis>

**Beispiel „Würfel“:** Das Gesetz gilt auch für Durchschnitte, nicht nur für Anteile. Wirf einen fairen
Würfel, und der laufende Mittelwert der Augenzahlen pendelt sich beim Erwartungswert 3,5 ein. Der
schattierte Bereich ist jetzt 3,5 ± 1,96 · σ/√n mit σ = √(35/12) ≈ 1,708, der Standardabweichung eines
einzelnen Wurfs.

<TryThis>

- Wechsle zu **Würfel** und würfle, bis die Linie innerhalb von ±0,1 um 3,5 bleibt. Wie viele Würfe dauert das ungefähr? Der Bereich erreicht ±0,1 bei etwa 1.100 Würfen.
- Vergleiche den Bereich bei 100 Würfen mit der Münze bei p = 0,5: Er ist etwa 3,4-mal so breit (±0,33 statt ±0,098), weil ein Würfelwurf 3,4-mal so stark streut wie ein Münzwurf (σ = 1,708 statt 0,5). Warum schrumpft er trotzdem in beiden Beispielen mit √n?

</TryThis>

**Beispiel „Roulette“:** Ein Glücksspiel zeigt dasselbe Gesetz mit negativem Erwartungswert. Beim
europäischen Roulette setzt du 1 € auf Rot. Wegen der grünen 0 gewinnt Rot mit Wahrscheinlichkeit 18/37,
ein Einsatz ist also im Mittel −1/37 ≈ −0,027 € wert. Anfangs kann eine Glückssträhne wie ein Gewinn
aussehen; auf lange Sicht pendelt sich der laufende Durchschnitt bei etwa −2,7 Cent pro Euro ein. Der
Bereich ist −1/37 ± 1,96 · σ/√n mit σ = √(1 − (1/37)²) ≈ 1.

<TryThis>

- _Roulette:_ Drücke ein paar Mal **+10 Spiele** und starte mehrere neue Zufallsläufe. Wie oft liegt der Durchschnitt nach 20 Spielen über null, wie oft nach 1.000?
- _Roulette:_ Lass 5.000 Spiele laufen. Der Durchschnitt pro Einsatz ist stabil, die Summe sinkt aber weiter (etwa um n/37). Wie passt beides zusammen?

</TryThis>

## Die Idee in einer Formel

Der Anteil von Kopf nach _n_ Würfen ist der Durchschnitt der einzelnen Ergebnisse (1 = Kopf, 0 = Zahl):

<Formula tex={String.raw`\hat{p}_n = \frac{1}{n}\sum_{i=1}^{n} X_i \;\xrightarrow{\;n \to \infty\;}\; p`} />

Wie stark der Anteil typischerweise um p streut, schrumpft mit der Wurzel aus n. Der schattierte Bereich
zeigt etwa ±2 dieser Standardfehler:

<Formula tex={String.raw`\text{SE}(\hat{p}_n) = \sqrt{\frac{p\,(1-p)}{n}}`} />

Um die Streuung zu halbieren, brauchst du also **viermal** so viele Würfe. Merk dir das – genau deshalb
brauchen A/B-Tests große Stichproben, um kleine Unterschiede zu erkennen.

Ein häufiges Missverständnis ist der _Spielerfehlschluss_: Nach fünfmal Zahl hintereinander ist Kopf
**nicht** „fällig“. Die Münze hat kein Gedächtnis. Der Anteil nähert sich p, weil frühe Serien durch
viele neue Würfe verdünnt werden – nicht, weil sie ausgeglichen werden.
