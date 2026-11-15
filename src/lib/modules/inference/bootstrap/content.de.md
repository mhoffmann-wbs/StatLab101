<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Du hast eine Stichprobe von Lieferzeiten und willst wissen, wie stark ihr Median schwanken würde, wenn du die ganze
Stichprobenziehung wiederholen könntest. Für einen Mittelwert gibt es dafür eine Formel. Für einen Median oder ein 90. Perzentil gibt es keine einfache.

Der **Bootstrap** umgeht das mit einem Kniff: Du behandelst deine Stichprobe als Ersatz für die Population. Du ziehst
n Werte daraus **mit Zurücklegen**, einige Werte kommen also doppelt vor und andere gar nicht, und berechnest die
Kennzahl für diese **Neuziehung**. Das wiederholst du tausendmal. Die Streuung dieser Zahlen zeigt, wie stark die
Kennzahl schwankt, und die mittleren 95 % davon bilden ein Intervall.

Unten siehst du eine Stichprobe von Lieferzeiten aus einer Population, die du später aufdecken kannst. Ziehe zuerst
eine einzelne Neuziehung, um zu sehen, wie sie aussieht, und dann viele.

<Simulation />

<TryThis>

- Klicke auf **1 Neuziehung**. Welche Werte wurden mehrfach gezogen, welche gar nicht? Im Schnitt fehlt etwa ein
  Drittel der Werte. Klicke ein paarmal: Wie stark bewegt sich die Kennzahl?
- Klicke bei ausgewähltem Median auf **1.000 ziehen**. Lies den Bootstrap-Standardfehler und das 95-%-Intervall in
  der Tabelle ab. Wähle dann **Neue Stichprobe**, ziehe wieder 1.000 und vergleiche: Wie stark ändern sich beide von
  einer Stichprobe zur nächsten?
- Wähle den **Mittelwert** und ziehe 1.000 Neuziehungen. Perzentilintervall und t-Intervall sind zwei verschiedene
  Rezepte. Wie nah beieinander liegen sie bei n = 30? Und bei n = 200?
- Wähle den **Median** und setze n auf 10. Das Histogramm wirkt zackig und lückenhaft. Warum? Aus 10 Werten lassen
  sich nur wenige verschiedene Mediane bilden, denn der Median ist immer einer der ursprünglichen Werte oder der
  Mittelwert von zweien. Erhöhe n auf 100 und sieh zu, wie sich die Lücken füllen.
- Setze den Haken bei **Mit neuen Stichproben aus der Population vergleichen**. Die orange Umrisslinie zeigt, was
  wirklich passiert, wenn du frische Stichproben ziehst. Ist das Bootstrap-Histogramm etwa gleich breit? Liegt es
  an derselben Stelle? Wähle ein paarmal **Neue Stichprobe**: Das Bootstrap-Histogramm folgt deiner Stichprobe, das
  orange bleibt stehen.
- Wähle das **90. Perzentil** bei n = 30 und dann bei n = 200. Mit wenigen Werten entscheiden die größten alles.
  Wie schneidet das Bootstrap-Intervall in beiden Fällen gegenüber der orangen Umrisslinie ab?

</TryThis>

## Von Neuziehungen zum Intervall

Ziehe B Neuziehungen der Größe n mit Zurücklegen und berechne für jede die Kennzahl θ*. Der **Bootstrap-Standardfehler** ist einfach die Standardabweichung dieser Werte:

<Formula tex={String.raw`\widehat{\text{SE}}_{\text{boot}} = \sqrt{\frac{1}{B-1} \sum_{b=1}^{B} \left(\hat\theta^*_b - \bar{\theta}^*\right)^2}`} />

Das **Perzentilintervall** nimmt Quantile dieser Werte. Für ein Konfidenzniveau 1 − α, etwa 95 %, schneidest du
auf jeder Seite α/2 ab:

<Formula tex={String.raw`\left[\; q_{\alpha/2}(\hat\theta^*),\; q_{1-\alpha/2}(\hat\theta^*) \;\right]`} />

Das ist die einfachste von mehreren Bootstrap-Varianten. Andere korrigieren Schiefe und Verzerrung, und bei kleinen
Stichproben sind sie wichtig. Außerdem hat der Bootstrap klare Grenzen: Er kennt nur deine Stichprobe. Ist sie
verzerrt, sind es die Neuziehungen auch. Ist sie winzig, fehlt ihr, was die Population in den Rändern bereithält.
Und das Histogramm liegt immer um die Kennzahl deiner Stichprobe, nicht um den wahren Wert: Der Bootstrap schätzt,
wie stark die Kennzahl schwankt, nicht, wo die Wahrheit liegt.

**Fazit:** Beim Bootstrap spielt deine eine Stichprobe die Population. Du ziehst daraus neu, berechnest die Kennzahl
und liest die Streuung der Ergebnisse als Standardfehler ab. Das klappt auch für Kennzahlen ohne Formel, kann aber
eine verzerrte oder sehr kleine Stichprobe nicht retten.
