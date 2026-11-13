<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Eine Kaffeemaschine soll 200 ml pro Tasse einfüllen, aber den wahren Durchschnitt kennst du nicht. Du misst ein paar Tassen und erhältst einen Stichprobenmittelwert – der fast sicher ein bisschen danebenliegt. Deshalb gibst du statt einer einzelnen Zahl einen Bereich an: ein **Konfidenzintervall**. Unten ist der wahre Mittelwert heimlich μ = 200 ml, und jede Zeile ist das Intervall aus einer neuen Stichprobe.

<Simulation />

<TryThis>

- Ziehe **100 Stichproben** bei 95 %. Wie viele Intervalle verfehlen μ (hohle rote Punkte)? Zu erwarten sind etwa 5, aber nicht genau 5.
- Behalte diese Stichproben und wechsle das Niveau auf **80 %**, dann auf **99 %**. Was passiert mit der Breite und mit der Anzahl der Fehlschüsse?
- Stelle n = 3 ein, ziehe 100 Stichproben und mache dasselbe mit n = 100. Welche Intervalle sind schmaler, und ändert sich der Anteil der Fehlschüsse?
- Schau dir eine einzelne rote Zeile an. Kannst du allein am Intervall erkennen, dass es danebenliegt? Warum nicht?

</TryThis>

## Worauf sich die 95 % beziehen

Für eine Stichprobe aus _n_ Werten mit Mittelwert x̄ und Standardabweichung _s_ lautet das Intervall

<Formula tex={String.raw`\bar{x} \;\pm\; t_{n-1,\,1-\alpha/2}\cdot\frac{s}{\sqrt{n}}`} />

mit α = 1 − Niveau. Der Faktor _t_ wächst mit dem Niveau, mehr Konfidenz bedeutet also ein breiteres Intervall. Die Breite schrumpft mit der Wurzel aus n: Mit viermal so vielen Tassen halbiert sie sich. Bei kleinem n ist _t_ deutlich größer als die bekannten 1,96, weil auch _s_ unsicher ist.

Die 95 % beschreiben das **Verfahren**: Würdest du das ganze Experiment oft wiederholen, enthielten etwa 95 % der Intervalle den Wert μ. Es ist _nicht_ die Wahrscheinlichkeit, dass μ in einem bestimmten Intervall liegt. μ ist eine feste Zahl, und ein fertiges Intervall enthält sie entweder oder nicht – du weißt nur nicht, was von beidem.

## Zweites Beispiel: eine Conversion-Rate

Wechsle das Beispiel auf **Conversion-Rate**. Jetzt will ein Shop wissen, welchen Anteil p seiner Besucher etwas kaufen. Du siehst _n_ Besucher, zählst die Conversions und erhältst eine beobachtete Rate p̂. Das klassische (Wald-)Intervall lautet

<Formula tex={String.raw`\hat{p} \;\pm\; z_{1-\alpha/2}\cdot\sqrt{\frac{\hat{p}(1-\hat{p})}{n}}`} />

Es beruht auf einer Normalapproximation, die genügend Conversions braucht, grob n·p ab 10. Bei wenigen Conversions versagt sie: Das Intervall kann unter 0 % reichen, und wenn niemand konvertiert (p̂ = 0), schrumpft es auf einen einzelnen Punkt bei 0 %, was sicher aussieht, es aber nicht ist. Das Wilson-Intervall ist anders konstruiert und bleibt zwischen 0 % und 100 %. Beide Methoden werden auf denselben Stichproben berechnet, du kannst also die Methode wechseln und die Überdeckungs-Karten vergleichen.

<TryThis>

- Stelle p = 2 %, n = 50 und Niveau 95 % ein, ziehe **100 Stichproben** oder mehr und schau dir das Wald-Intervall an. Wechsle dann auf **Wilson** bei denselben Stichproben. Exakte Rechnung: Wald enthält p nur in etwa 64 % der Stichproben, Wilson in etwa 92 %. Welches liegt näher an 95 %, und was zahlst du dafür an Breite?
- Suche bei denselben Einstellungen Zeilen, in denen niemand konvertiert hat. Wie sieht das Wald-Intervall dort aus, und enthält es p? Wechsle zu Wilson und vergleiche. Erhöhe dann n auf 500: Wie oft passiert das noch?

</TryThis>

Die genauen Werte springen mit n und p hin und her, deshalb gibt es keine Regel für alle Fälle. Als Faustregel gilt: Das Wald-Intervall ist bei vielen Conversions in Ordnung und bei wenigen unzuverlässig, während Wilson in beiden Fällen nah am Soll-Niveau bleibt.

**Fazit:** Konfidenz ist eine Eigenschaft der Methode, nicht eines einzelnen Intervalls. Höhere Konfidenz kostet Breite, und mehr Daten holen sie zurück.
