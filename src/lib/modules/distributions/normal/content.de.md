<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Viele Messwerte häufen sich um einen Durchschnitt und werden nach beiden Seiten gleichmäßig seltener – das ergibt die bekannte Glockenform.
Die Körpergröße ist ein Klassiker: Die meisten Erwachsenen liegen nahe am Durchschnitt, sehr kleine und sehr große Menschen sind selten.
Die **Normalverteilung** beschreibt diese Form mit nur zwei Zahlen: dem Mittelwert μ (wo die Glocke sitzt) und der
Standardabweichung σ (wie breit sie ist). Die Fläche unter der Kurve zwischen zwei Größen ist die Wahrscheinlichkeit, dort zu landen.

Unten folgt die Körpergröße Erwachsener einer Normalverteilung. Verändere μ und σ, wähle einen Bereich und lies seine Wahrscheinlichkeit an der schattierten Fläche ab.

<Simulation />

Die Simulation hat ein zweites Beispiel, **Testwerte** auf einer Skala im IQ-Stil (oben im Panel umschalten). Solche Skalen sind so gebaut, dass die Werte μ = 100 und σ = 15 haben. Zieh am Wert und beobachte drei Zahlen: den z-Wert (wie viele σ er vom Mittelwert entfernt liegt), das Perzentil (der Anteil der Menschen darunter) und wie selten er ist, als „1 von N“. Die kleine z-Achse über dem Diagramm zeigt dieselben Stellen in Standardabweichungen.

Die Simulation hat ein drittes Beispiel, **Messfehler**: Du wiegst immer wieder ein 500-g-Referenzgewicht auf einer Küchenwaage. Jeder Messwert ist der wahre Wert plus eine _Verzerrung_ (ein systematischer Fehler der Waage) plus ein _zufälliger Fehler_. Der zufällige Fehler ist die Summe vieler kleiner Störungen, deshalb ist er ungefähr normalverteilt. Die Verzerrung verschiebt die ganze Glocke weg von 500 g, und σ bestimmt ihre Breite: Eine präzise, aber falsch justierte Waage ist nicht richtig. Wenn du Gruppen von n Messwerten mittelst, streuen die Mittelwerte weniger (σ/√n), bleiben aber um den verzerrten Wert zentriert. Mehr Messwerte zu mitteln behebt nie eine falsch justierte Waage.

<TryThis>

- Ändere nur μ. Die ganze Kurve verschiebt sich entlang der Achse, ihre Form bleibt gleich. Die Wahrscheinlichkeit für einen festen Bereich zwischen a und b ändert sich nur, weil der Bereich jetzt anders zum Gipfel liegt.
- Ändere nur σ. Mit wachsendem σ wird die Kurve breiter und flacher. Warum muss der Gipfel sinken? (Die Gesamtfläche unter der Kurve ist immer 1.)
- Wähle **über b** und verschiebe b, bis die Wahrscheinlichkeit nahe bei 5 % liegt. Mit den Startwerten sind etwa 5 % der Menschen größer als rund 187 cm. Vergleiche das mit μ + 1,64 σ.
- Schalte ±1σ, ±2σ und ±3σ ein und drücke ein paar Mal auf **1.000 Personen ziehen**. Wie nah kommen die Anteile der Stichprobe an 68,3 %, 95,4 % und 99,7 %? Hängt die Übereinstimmung von μ und σ ab?
- Wähle **über b** mit b = 190. Lies den z-Wert einer 190 cm großen Person ab und vergleiche ihn mit der Fläche unter der Standardnormalkurve. Setze dann σ auf 6 cm: z ändert sich, aber bleibt die Standardnormalkurve dieselbe?
- _Testwerte:_ Zieh den Wert auf 130. Wie groß ist z, und welcher Anteil der Menschen liegt ungefähr darüber? Probiere dann 115 und 145 und vergleiche die „1 von N“-Werte: Wie schnell wird der Rand dünn?
- _Testwerte:_ Setze σ = 10 und lass den Wert bei 130. z ändert sich, aber markiert die z-Achse noch dieselbe Form? Welcher Wert hat jetzt dasselbe Perzentil, das 130 vorher hatte?
- _Messfehler:_ Setze die Verzerrung auf 0 und σ auf 4 g, mach mehrmals 100 Messungen und merke dir den Anteil innerhalb von ±5 g. Setze jetzt die Verzerrung auf +8 g und σ auf 1 g. Die Waage ist viel präziser, trotzdem sinkt der Anteil innerhalb von ±5 g. Warum? (Präzision ist nicht Richtigkeit.)
- _Messfehler:_ Setze die Verzerrung auf +3 g und n = 20 und mach einige hundert Messungen. Die Std.-Abw. der Gruppenmittelwerte sollte nahe bei σ/√n liegen, aber wo liegen die Mittelwerte? Vergleiche den Mittelwert mit dem wahren Wert: Wie viele Messungen bräuchtest du, um die Verzerrung loszuwerden?

</TryThis>

## Standardisieren und die 68-95-99,7-Regel

Die Dichte einer Normalverteilung mit Mittelwert μ und Standardabweichung σ ist

<Formula tex={String.raw`f(x) = \frac{1}{\sigma\sqrt{2\pi}}\, e^{-\frac{(x-\mu)^2}{2\sigma^2}}`} />

Der z-Wert sagt dir, wie viele Standardabweichungen ein Wert über (oder unter) dem Mittelwert liegt:

<Formula tex={String.raw`z = \frac{x-\mu}{\sigma}`} />

Egal, wie μ und σ aussehen: z folgt der Standardnormalverteilung N(0, 1). Deshalb genügt eine einzige Tabelle (oder eine Funktion Φ, die Verteilungsfunktion) für alle Normalverteilungen:

<Formula tex={String.raw`P(a \le X \le b) = \Phi(z_b) - \Phi(z_a)`} />

Die bekanntesten Werte von Φ ergeben die 68-95-99,7-Regel. Die exakten Anteile innerhalb von k Standardabweichungen um den Mittelwert sind

<Formula tex={String.raw`P(\mu - k\sigma \le X \le \mu + k\sigma) = 68{,}3\,\%,\ 95{,}4\,\%,\ 99{,}7\,\%\quad\text{für } k = 1, 2, 3`} />

**Fazit:** μ verschiebt die Glocke, σ streckt sie, und die Fläche darunter ist immer 1. Das Standardisieren mit z macht aus jeder Normalverteilung dieselbe N(0, 1), sodass Wahrscheinlichkeiten zu Flächen werden, die du nachschlagen kannst. Rund 68 % der Werte liegen innerhalb von einer σ um den Mittelwert, 95 % innerhalb von zwei und fast alle innerhalb von drei.
