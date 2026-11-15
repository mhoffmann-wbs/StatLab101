<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Manche Ergebnisse sind Ja oder Nein: Hat der Besucher etwas gekauft, wurde die E-Mail geöffnet, hat der Kunde gekündigt?
Kodierst du sie als 1 und 0, ist der Mittelwert dieser Spalte eine Wahrscheinlichkeit. Genau die willst du vorhersagen:
die Wahrscheinlichkeit für ein „Ja“ bei einem gegebenen Wert von x, hier die Minuten auf der Seite eines Shops.

Eine Gerade ist dafür ein schlechtes Modell. Sie sagt bereitwillig „Wahrscheinlichkeiten“ unter 0 und über 1 voraus und
steigt im gleichen Tempo weiter, obwohl die Kaufchance längst abflacht. Die logistische Regression biegt die Gerade zu
einem S: Die Wahrscheinlichkeit steigt zuerst langsam, in der Mitte am schnellsten und nähert sich dann 0 und 1, ohne sie
je zu erreichen. Gleichbedeutend sind die **Log-Odds** des Kaufs eine Gerade in x. Die Kurve wird per Maximum Likelihood
gefunden: Wähle die Koeffizienten, bei denen die beobachteten Daten möglichst wahrscheinlich sind. Dafür gibt es keine
geschlossene Formel, der Computer rechnet iterativ.

Unten siehst du 30 Besucher. Vergleiche die S-Kurve mit der Geraden und passe dann selbst eine Kurve an.

<Simulation />

<TryThis>

- Setze das Häkchen bei **Mit einer Geraden vergleichen**. Was sagt sie bei 0 und bei 20 Minuten vorher? Warum können
  diese Zahlen keine Wahrscheinlichkeiten sein?
- Setze das Häkchen bei **Selbst anpassen** und stelle b₀ und b₁ so ein, dass deine Kurve den Daten folgt. Beobachte die
  Log-Likelihood: Wie nah kommst du ans Maximum? Drück dann auf **Beste Anpassung zeigen** und sieh, wie weit du lagst.
- Zieh einen Käufer von rechts ganz nach links. Wie reagieren Kurve und Odds Ratio? Welche einzelnen Punkte ziehen
  am stärksten an der Kurve?
- Lies das Odds Ratio pro Minute ab. Was bedeutet e^b₁ = 1,6 in Worten? Vergleiche es mit dem Wert pro 5 Minuten:
  Warum ist das nicht einfach 5 × 1,6?
- Schiebe die Käufer nach rechts und die Nichtkäufer nach links, bis kein Punkt der einen Klasse mehr zwischen denen der
  anderen liegt. Was passiert mit der Kurve und mit der Meldung rechts? Zieh dann einen einzelnen Punkt zurück über die
  Lücke.
- Wo liegt der 50-%-Punkt? Stelle den Regler **Vorhersage bei** darauf ein und prüfe, dass die Wahrscheinlichkeit 50 % ist.
  Drück ein paar Mal auf **Neue Daten**: Wie stark wandert dieser Punkt, obwohl das wahre Modell gleich bleibt?

</TryThis>

## Die S-Kurve und die Odds

Das Modell liefert die Wahrscheinlichkeit für ein „Ja“ bei gegebenem x:

<Formula tex={String.raw`p(x) = \frac{1}{1 + e^{-(b_0 + b_1 x)}}`} />

Umgestellt heißt das: Die Log-Odds sind linear in x. Die Odds sind p / (1 − p), zum Beispiel 3 zu 1 bei p = 0,75:

<Formula tex={String.raw`\log\frac{p(x)}{1 - p(x)} = b_0 + b_1 x`} />

Also ist b₁ die Änderung der Log-Odds pro zusätzlicher Minute. Durch Exponieren erhältst du das **Odds Ratio**: Jede
zusätzliche Minute multipliziert die Odds mit

<Formula tex={String.raw`e^{b_1}`} />

Ein Odds Ratio von 1,6 bedeutet, dass die Odds etwa von 1 zu 1 auf 1,6 zu 1 steigen. Das ist ein Faktor auf die Odds,
nicht auf die Wahrscheinlichkeit: Von p = 0,5 geht die Wahrscheinlichkeit auf 0,62, von p = 0,9 nur auf 0,94. Die Wirkung
einer Minute auf die Wahrscheinlichkeit hängt also vom Ausgangspunkt ab, deshalb ist die Kurve in der Mitte am
steilsten. Ein Odds Ratio von 1 heißt kein Effekt, unter 1 sinken die Odds.

Die Koeffizienten maximieren die **Likelihood**, die Wahrscheinlichkeit der beobachteten Nullen und Einsen unter der
Kurve (y ist 1 oder 0):

<Formula tex={String.raw`L(b_0, b_1) = \prod_{i=1}^{n} p(x_i)^{y_i}\,\bigl(1 - p(x_i)\bigr)^{1 - y_i}`} />

In der Praxis maximierst du ihren Logarithmus, eine Summe, und genau diese Zahl zeigt die Simulation. Die
Log-Likelihood ist immer negativ, und näher an 0 ist besser. Die Standardfehler ergeben sich daraus, wie scharf die
Likelihood ihren Gipfel hat. Liegt eine Klasse komplett auf einer Seite der anderen, wächst die Likelihood mit jeder
steileren Kurve weiter, und es gibt keine endliche beste Anpassung.

Das Modell liefert Wahrscheinlichkeiten und sonst nichts. Für eine Ja/Nein-Vorhersage brauchst du eine Schwelle, und 50 %
sind eine Wahl, kein Teil des Modells. Der Punkt mit p = 0,5 liegt bei x = −b₀ / b₁, und eine andere Schwelle, etwa weil ein
verpasster Käufer teurer ist als ein vergebliches Angebot, verschiebt ihn.

**Fazit:** Modelliere bei einem Ja/Nein-Ergebnis die Wahrscheinlichkeit mit einer S-Kurve, deren Log-Odds linear in x
sind. Passe sie per Maximum Likelihood an, lies e^b₁ als Faktor auf die Odds pro Einheit von x (nicht auf die
Wahrscheinlichkeit) und denke daran, dass die 50-%-Grenze deine Entscheidung ist, nicht die des Modells.
