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
