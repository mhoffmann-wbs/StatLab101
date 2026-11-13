<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Du änderst die Farbe eines „Jetzt kaufen“-Buttons und willst wissen, ob dadurch mehr Besucher kaufen. In einem
**A/B-Test** sieht jeder Besucher zufällig entweder die aktuelle Version **A** oder die neue Version **B**, und du
vergleichst die **Conversion-Raten** – den Anteil der Besucher, die kaufen.

Der Haken: Selbst wenn B wirklich besser ist, lässt der Zufall die beobachteten Raten schwanken. Hier legst du die
_wahren_ Raten selbst fest – etwas, das du in der Realität nie weißt – und siehst, was ein Experiment tatsächlich
beobachtet.

<Simulation />

<TryThis>

- Drücke **Abspielen** mit den Standardeinstellungen. An welchem Tag wird das Ergebnis signifikant? Starte ein paar
  **neue Zufallsläufe** – ist es immer derselbe Tag?
- Stelle beide Raten auf **10 %** – ein _A/A-Test_, bei dem sich nichts unterscheidet. Lass alle 42 Tage mehrmals
  laufen und beobachte die p-Wert-Linie. Taucht sie manchmal in die grüne Zone ein, obwohl es keinen echten
  Unterschied gibt?
- Mach den Unterschied winzig (10 % vs. 10,5 %). Erreichst du innerhalb von 42 Tagen Signifikanz? Was hilft mehr:
  mehr Besucher pro Tag oder ein größeres α?
- Schalte das obere Diagramm auf **Unterschied B − A**. Vergleiche den Moment, in dem das schattierte Band die
  Linie „kein Unterschied“ nicht mehr berührt, mit dem Moment, in dem der p-Wert unter α fällt.

</TryThis>

## Wie der Test entscheidet

Der **z-Test für zwei Anteile** misst, wie viele Standardfehler der beobachtete Unterschied von null entfernt ist.
Unter der Nullhypothese „A und B konvertieren gleich gut“ teilen sich beide Gruppen eine gemeinsame Rate:

<Formula tex={String.raw`z = \frac{\hat p_B - \hat p_A}{\sqrt{\hat p\,(1-\hat p)\left(\frac{1}{n_A} + \frac{1}{n_B}\right)}}, \qquad \hat p = \frac{x_A + x_B}{n_A + n_B}`} />

Der **p-Wert** ist die Wahrscheinlichkeit für einen mindestens so großen Unterschied, _wenn es in Wahrheit keinen
Unterschied gäbe_. Liegt er unter dem Signifikanzniveau α (oft 5 %), nennt man das Ergebnis signifikant.

Das **Konfidenzintervall** des Unterschieds zeigt den Bereich wahrer Unterschiede, die zu den Daten passen:

<Formula tex={String.raw`(\hat p_B - \hat p_A) \pm z_{1-\alpha/2}\,\sqrt{\frac{\hat p_A(1-\hat p_A)}{n_A} + \frac{\hat p_B(1-\hat p_B)}{n_B}}`} />

Beide Ansichten erzählen fast dieselbe Geschichte: Das Ergebnis ist ziemlich genau dann signifikant, wenn das
Intervall die Null nicht mehr enthält.

Eine Warnung: Die p-Wert-Linie wandert auf und ab. Wenn du den Test beim ersten Eintauchen unter α stoppst, erklärst
du viel zu oft einen Gewinner. Lege die Dauer **vorher** fest – ein späteres Modul zeigt, wie du die nötige
Stichprobengröße berechnest.
