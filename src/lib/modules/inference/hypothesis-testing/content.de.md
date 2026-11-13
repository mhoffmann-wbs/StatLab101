<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein Signifikanztest funktioniert wie ein Gerichtsverfahren: Der Angeklagte gilt als unschuldig, bis die Beweise unter
dieser Annahme sehr unwahrscheinlich sind. Hier ist der „Angeklagte“ die Behauptung einer Bäckerei, ihre Brote wögen im
Mittel 500 g. Du wiegst ein paar Brote und fragst: Wie überraschend wäre diese Stichprobe, wenn die Behauptung stimmt?

Den wahren mittleren Wert stellst du selbst ein, du kennst also die Wahrheit. Der Test kennt sie nicht – er sieht nur
die Stichprobe.

<Simulation />

<TryThis>

- Stelle den wahren Mittelwert auf 500 g und drücke mehrmals auf **Neue Stichprobe wiegen**. Wie oft lehnst du H₀ bei
  α = 0,05 ab? Jede dieser Ablehnungen ist ein Fehlalarm.
- Setze den wahren Mittelwert auf 496 g und vergleiche n = 5 mit n = 80. Warum lehnt die größere Stichprobe viel
  häufiger ab?
- Wechsle zu H₁: **μ &lt; 500**. Finde eine Stichprobe, bei der der einseitige Test ablehnt, der zweiseitige aber nicht.
  Warum muss die Richtung von H₁ festgelegt werden, _bevor_ du die Daten siehst?
- Setze α = 0,01. Der Ablehnungsbereich schrumpft – was passiert mit den Fehlalarmen, was mit verpassten
  Unterschieden?
- Vergleiche beim zweiseitigen Test über mehrere Stichproben das Konfidenzintervall mit der Entscheidung. Liegt 500 g
  jemals im Intervall, wenn H₀ abgelehnt wird?

</TryThis>

## Die Formeln hinter den Schritten

Die Teststatistik misst, wie weit der Stichprobenmittelwert vom behaupteten Wert entfernt ist – in Einheiten des
Standardfehlers:

<Formula tex={String.raw`t = \frac{\bar x - \mu_0}{s/\sqrt{n}}`} />

Gilt H₀, folgt t einer t-Verteilung mit n − 1 Freiheitsgraden. Der p-Wert ist die Wahrscheinlichkeit, unter H₀ ein t zu
erhalten, das mindestens so extrem ist wie das beobachtete:

<Formula tex={String.raw`p_{\text{zweiseitig}} = P\bigl(|T| \ge |t|\bigr), \qquad p_{\text{einseitig}} = P(T \le t)`} />

H₀ bei p &lt; α abzulehnen heißt dasselbe, wie abzulehnen, wenn t im Ablehnungsbereich jenseits des kritischen Werts
liegt, zum Beispiel |t| &gt; t<sub>1−α/2, n−1</sub> im zweiseitigen Fall. Das (1 − α)-Konfidenzintervall für μ schließt μ₀
genau in diesen Fällen aus.

Eine abgelehnte H₀ bedeutet: Diese Stichprobe wäre unter der Behauptung ungewöhnlich. Es kann trotzdem ein Fehlalarm
sein, und eine Nicht-Ablehnung kann ein verpasster Unterschied sein – wie oft das passiert, zeigt das nächste Modul
„Fehler 1. und 2. Art und Power“.

**Fazit:** „H₀ nicht ablehnen“ heißt nicht, dass H₀ stimmt. Fehlende Belege sind kein Beleg für das Gegenteil – bei
kleiner Stichprobe kommt sogar eine deutlich zu leichte Bäckerei davon.
