<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein Lieferdienst hat für einige seiner Transporter notiert, wie viele Kilometer sie an einem Tag gefahren sind und wie viele Liter Sprit sie verbraucht haben. An solche Daten lassen sich zwei verschiedene Fragen stellen. _Wie hoch ist der durchschnittliche Verbrauch an einem 150-km-Tag?_ Das fragt, wo die Regressionsgerade liegt, und darauf antwortet ein **Konfidenzintervall**. _Wie viel verbraucht die Fahrt von morgen über 150 km?_ Das betrifft einen einzelnen Tag, und darauf antwortet nur ein **Prognoseintervall**. Hinter den Daten steckt im Verborgenen eine Gerade mit 0,09 l pro km und einem Sockel von 2 l, und jeder Tag streut mit σ = 2,5 l um sie herum.

<Simulation />

<TryThis>

- Sieh dir das Diagramm bei **n = 20** an. Welches Band ist breiter, und wo ist jedes Band am schmalsten? Prüfe, dass die schmalste Stelle bei der mittleren Strecke liegt und beide Bänder zu den Rändern hin aufgehen.
- Klick auf **Mit 1.000 neuen Tagen prüfen**. Wie viele der neuen Tage landen ungefähr im Prognoseband und wie viele im Konfidenzband? Welches Band würdest du nehmen, um den Spritbedarf eines Transporters für morgen zu planen?
- Erhöhe **n** auf 200 und prüfe erneut. Das Konfidenzband schmiegt sich fast an die Gerade. Was passiert mit dem Prognoseband und mit dem Anteil neuer Tage darin?
- Stell **x₀** auf 260 km, weit außerhalb der beobachteten 40–220 km. Wie verändern sich beide Intervalle? Was müsstest du annehmen, um ihnen dort zu trauen?
- Klick bei n = 5 mehrmals auf **Neuer Zufallslauf**. Wie stark wackeln die Gerade und mit ihr jedes Band von Stichprobe zu Stichprobe?

</TryThis>

## Die zusätzliche „1 +“

Beide Intervalle bestehen aus denselben Zutaten: der Reststandardabweichung _s_, dem Abstand von x₀ zur mittleren Strecke x̄ und einem _t_-Wert. Für die Regressionsgerade bei der Strecke x₀ lautet das Konfidenzintervall

<Formula tex={String.raw`\hat{y}(x_0) \;\pm\; t_{n-2,\,0{,}975}\cdot s\cdot\sqrt{\frac{1}{n} + \frac{(x_0-\bar{x})^2}{S_{xx}}}, \qquad S_{xx} = \sum_{i=1}^{n}(x_i-\bar{x})^2`} />

und das Prognoseintervall

<Formula tex={String.raw`\hat{y}(x_0) \;\pm\; t_{n-2,\,0{,}975}\cdot s\cdot\sqrt{1 + \frac{1}{n} + \frac{(x_0-\bar{x})^2}{S_{xx}}}`} />

Der einzige Unterschied ist die **1** unter der Wurzel. Die Terme 1/n und (x₀ − x̄)²/S<sub>xx</sub> beschreiben, wie unsicher die Gerade selbst ist. Beide schrumpfen, wenn du mehr Daten sammelst. Die 1 steht für die Streuung eines neuen Tages um die wahre Gerade, und keine Datenmenge nimmt sie weg. Deshalb flacht das letzte Diagramm bei etwa 2 · 1,96 · σ ≈ 9,8 l ab, während das Konfidenzintervall weiter gegen null schrumpft.

Ohne Regression gilt dieselbe Idee für einen einfachen Mittelwert. Den Mittelwert schätzt du mit x̄ ± t · s / √n. Für einen neuen Einzelwert nimmst du

<Formula tex={String.raw`\bar{x} \;\pm\; t_{n-1,\,0{,}975}\cdot s\cdot\sqrt{1 + \frac{1}{n}}`} />

Der Term (x₀ − x̄)² krümmt beide Bänder: Je weiter x₀ von der Mitte der Daten entfernt ist, desto mehr zählt die Neigung der Geraden. Außerhalb des beobachteten Bereichs werden beide Bänder immer breiter, und sie gelten nur, wenn das geradlinige Modell mit gleichbleibender Streuung dort noch stimmt, was die Daten dir nicht verraten.

Ein Konfidenzintervall zur Beurteilung von Einzelfällen zu verwenden, ist ein klassischer Überoptimismus-Fehler. Es wirkt präzise, weil das Band schmal ist, beschreibt aber nur den Durchschnitt. Fallen viele einzelne Tage heraus, ist genau das zu erwarten.

**Fazit:** Ein Konfidenzintervall handelt vom Durchschnitt, ein Prognoseintervall vom nächsten Einzelfall. Mehr Daten schrumpfen das erste gegen null, das zweite wird aber nie schmaler als die natürliche Streuung der Einzelwerte.
