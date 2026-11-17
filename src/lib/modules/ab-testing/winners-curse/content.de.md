<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Dein Team testet Checkout-Änderung um Checkout-Änderung. Die meisten Tests zeigen nichts, aber ab und zu ist einer
„signifikant“ mit einem schönen Lift – und genau der wird ausgerollt und gefeiert. Monate später beträgt der Lift im
Dashboard nur einen Bruchteil dessen, was der Test versprochen hat. Niemand hat gelogen: Das ist der **Fluch des
Gewinners**.

Der Grund: Ein einzelner Test misst den wahren Effekt plus Rauschen. Ist der Test zu klein, ist das Rauschen groß im
Vergleich zum Effekt, und nur die Experimente, bei denen das Rauschen die Schätzung zufällig weit nach oben getrieben
hat, überschreiten die Signifikanzgrenze. Wer die Gewinner auswählt, wählt die Glückspilze aus.

Unten wird dieselbe Checkout-Änderung immer wieder getestet. B ist wirklich ein bisschen besser als A, aber die Tests
sind klein.

<Simulation />

<TryThis>

- Führe mit den Standardwerten **1.000 Experimente** durch. Wie viele werden signifikant? Vergleiche den mittleren
  Lift dieser Gewinner mit dem wahren Lift von +3 %.
- Schau auf die orangefarbenen Balken: Manche signifikanten Ergebnisse zeigen in die **falsche Richtung** – B wirkt
  signifikant schlechter als A, obwohl es in Wahrheit besser ist. Wie häufig sind sie, und wie ändert sich das, wenn
  du mehr Besucher sammelst?
- Erhöhe die **Besucher pro Gruppe** Schritt für Schritt. Beobachte, wie die Power steigt und der Übertreibungsfaktor
  gegen 1 sinkt. Ab welcher Power ist die Übertreibung klein genug, um nicht mehr zu stören?
- Setze den **wahren Lift auf 0 %**. Jetzt ist jedes signifikante Ergebnis falsch positiv. Wie sieht das Histogramm
  der Gewinner aus, und was passiert mit der Übertreibung?
- Suche im unteren Diagramm deine Einstellung. Wähle dann bei den Standard-Besuchern einen größeren wahren Lift
  (z. B. +15 %). Wohin wandert der Punkt, und warum?

</TryThis>

## Wie stark übertreiben Gewinner?

Angenommen, die Schätzung θ̂ eines Effekts θ ist ungefähr normalverteilt um θ mit Standardfehler SE. Ein Test ist
signifikant, wenn |θ̂| etwa 1,96·SE übersteigt. Ist θ klein im Vergleich zu SE, liegen fast alle signifikanten
Schätzungen weit draußen im Rand – per Konstruktion mindestens 1,96·SE von null entfernt, egal wie klein θ ist.
Gelman und Carlin nennen die entstehende Überschätzung den **Typ-M-Fehler** (magnitude), ein signifikantes Ergebnis mit
falschem Vorzeichen einen **Typ-S-Fehler** (sign):

<Formula tex={String.raw`\text{Übertreibung} = \frac{E\big[\,|\hat\theta|\ \big|\ \text{signifikant}\,\big]}{|\theta|}`} />

Das untere Diagramm zeigt diese erwartete Übertreibung in Abhängigkeit von der Power. Bei 80 % Power beträgt sie nur
etwa 1,1 – die Gewinner sind fast ehrlich. Bei 10–20 % Power liegt sie typischerweise beim 2- bis 3-Fachen oder
darüber und wächst unbegrenzt, wenn die Power gegen α sinkt. Die Power zeigt dir, wie stark der Filter das
verzerrt, was du siehst.

Das ist **Regression zur Mitte** in anderer Gestalt: Du hast die Extremwerte einer verrauschten Messung ausgewählt,
also landet eine Wiederholung erwartungsgemäß näher an der Wahrheit. Deshalb sehen veröffentlichte und ausgerollte
Gewinner oft besser aus, als sie später abschneiden.

**Fazit:** Plane mit mindestens 80 % Power. Ein überraschend großer Gewinner-Lift aus einem kleinen Test ist
wahrscheinlich aufgebläht – teste ihn erneut oder schrumpfe die Schätzung in Richtung dessen, was du vorher erwartet
hast, bevor du ausrollst.
