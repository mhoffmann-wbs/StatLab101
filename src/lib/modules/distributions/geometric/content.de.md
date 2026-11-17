<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Im [Binomial-Modul](../binomial/) hast du die Zahl der Versuche n festgelegt und die Erfolge gezählt. Drehe das um:
Lege die Zahl der Erfolge auf **einen** fest und zähle die **Versuche, bis er eintritt**. Würfle, bis die erste
Sechs fällt. Manchmal klappt es gleich beim ersten Wurf, manchmal dauert es zwanzig. Die Anzahl der Würfe X folgt
einer **geometrischen Verteilung**.

Jeder Wurf ist ein Ja/Nein-Versuch mit Erfolgswahrscheinlichkeit p (für eine Sechs ist p = 1/6). Der erste Erfolg im
k-ten Wurf bedeutet: erst k − 1 Misserfolge, dann ein Erfolg. Kurze Wartezeiten sind am wahrscheinlichsten, lange
werden Schritt für Schritt seltener, und die Balken schrumpfen jedes Mal um denselben Faktor 1 − p. Im Mittel wartest
du 1/p Würfe: sechs Würfe auf eine Sechs.

Dazu kommt eine zweite Überraschung: Die Verteilung hat **kein Gedächtnis**. Nach zehn Würfen ohne Sechs sieht die
Wartezeit, die noch vor dir liegt, genau so aus wie ganz am Anfang. Die Sechs ist nicht „fällig“. Das ist auch das
diskrete Gegenstück zur [Exponentialverteilung](../exponential/), die dieselbe Idee für stetige Wartezeiten
beschreibt.

Drücke **Würfeln bis zur Sechs**, um ein Experiment zu beobachten, dann **1.000-mal wiederholen**, und vergleiche die
simulierten Anteile (Punkte) mit der Theorie (Balken).

<Simulation />

<TryThis>

- Drücke ein paar Mal **Würfeln bis zur Sechs**. Wie stark schwankt die Anzahl der Würfe von Experiment zu Experiment?
- Drücke **1.000-mal wiederholen** und vergleiche die Punkte mit den Balken. Liegt die mittlere Anzahl Würfe in der
  Nähe von 1/p = 6? Drücke den Knopf erneut, um weitere Experimente hinzuzufügen.
- Schau bei „Erfolg innerhalb von k Würfen“ und stelle k auf **6**. Die Theorie sagt 1 − (5/6)<sup>6</sup> ≈ 66,5 %.
  Nach den „erwarteten“ sechs Würfen hat also noch etwa ein Drittel aller Experimente keine Sechs. Welches k brauchst
  du für 90 %?
- Stelle „Du hast schon m-mal verloren“ auf **10** und vergleiche die Punkte im unteren Diagramm mit den Balken. Sehen
  die weiteren Würfe anders aus als bei einem frischen Start? Vergleiche die durchschnittlich weiteren Würfe mit 1/p.
- Ziehe p auf **2 %** und auf **50 %**. Wie ändern sich die Form der Balken und der Mittelwert 1/p? Mit
  **Würfel: 1/6** kommst du zum Würfel zurück.

</TryThis>

## Die Formeln hinter den Balken

X sei die Anzahl der Versuche bis einschließlich zum ersten Erfolg. Davor kommen k − 1 Misserfolge:

<Formula tex={String.raw`P(X = k) = (1 - p)^{k-1}\, p, \qquad k = 1, 2, 3, \dots`} />

Länger als k Versuche zu warten heißt, dass die ersten k Versuche alle misslingen. Daher gilt

<Formula tex={String.raw`P(X \le k) = 1 - (1 - p)^k, \qquad E[X] = \frac{1}{p}, \qquad \operatorname{sd}(X) = \frac{\sqrt{1 - p}}{p}`} />

Die Gedächtnislosigkeit sagt, dass frühere Misserfolge nichts an der verbleibenden Wartezeit ändern:

<Formula tex={String.raw`P(X > m + j \mid X > m) = P(X > j)`} />

Das ist der **Spielerfehlschluss**, richtig herum betrachtet: Eine Pechsträhne macht einen Erfolg im nächsten Versuch
nicht wahrscheinlicher, denn jeder Versuch ist unabhängig und die Chance bleibt p.

Beachte eine zweite Konvention: Manche Bücher und Programme zählen nur die **Misserfolge vor dem ersten Erfolg**.
Dann beginnt der Wertebereich bei 0 statt bei 1, und der Mittelwert ist (1 − p)/p. Das Modul und der Python-Code
verwenden die Variante, die den erfolgreichen Versuch mitzählt.

**Fazit:** Die Anzahl der Versuche bis zum ersten Erfolg ist geometrisch verteilt: P(X = k) = (1 − p)<sup>k−1</sup>p
mit Mittelwert 1/p. Kurze Wartezeiten sind am häufigsten, lange Pechsträhnen kommen regelmäßig vor, und die
Vergangenheit ändert nichts an der Wartezeit, die noch vor dir liegt.
