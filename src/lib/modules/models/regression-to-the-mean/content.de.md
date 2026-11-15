<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Was du zweimal misst, besteht aus Können und Glück. Das Können bleibt stabil, das Glück wird jedes Mal neu gezogen.
Wählst du die Vertriebsmitarbeitenden mit der besten Woche aus, erwischst du die Könnerinnen und Könner, aber auch
alle, die zufällig eine Glückswoche hatten. Das Können nehmen sie in die nächste Woche mit, das Glück nicht.

Deshalb ist die obere Gruppe aus Woche 1 in Woche 2 im Schnitt schlechter und die untere besser, obwohl niemand
etwas getan hat. Die Gruppenmittel wandern zum Gesamtmittel. Das ist die **Regression zur Mitte**. Der Name geht auf
Francis Galton zurück, dem auffiel, dass sehr große Eltern große Kinder haben, im Schnitt aber nicht ganz so große
wie sie selbst.

Man übersieht den Effekt leicht, und er verleitet dazu, alles zu loben oder zu tadeln, was dazwischen passiert ist:
einen Bonus, einen neuen Ablauf, ein Coaching. Unten haben 200 Personen zwei Wochen Umsatz. Zwischen den Wochen
ändert sich nichts außer dem Glück.

<Simulation />

<TryThis>

- Lass die Startwerte stehen und sieh dir die Pfeile an. Wohin geht der Mittelwert der besten 10 % von Woche 1 zu
  Woche 2, und wohin der der schlechtesten 10 %? Was passiert mit dem Gesamtmittel?
- Stelle den Glücksanteil auf 0 %. Dann auf 100 %. In welchem Fall bleiben die Gruppen, wo sie sind, und in welchem
  fallen sie ganz auf das Gesamtmittel zurück? Wie groß ist jeweils die Korrelation r?
- Vergleiche die Steigung der Kleinste-Quadrate-Geraden mit der Korrelation r für mehrere Glücksanteile. Beide Wochen
  haben dieselbe Streuung, deshalb ist die Steigung etwa r. Warum bedeutet eine Steigung unter 1, dass Extremwerte
  zurückgezogen werden?
- Schalte **Maßnahme für die untere Gruppe** ein und lass den wahren Effekt bei 0. Die untere Gruppe „verbessert“ sich
  trotzdem: um wie viel? Drücke ein paar Mal auf **Neuer Zufallslauf**, um zu sehen, wie stabil das ist.
- Schalte jetzt **Zufällige Kontrollgruppe zeigen** ein. Nur die Hälfte der unteren Gruppe bekommt die Maßnahme.
  Vergleiche die naive Vorher-nachher-Veränderung mit dem Unterschied zwischen den Hälften. Welcher der beiden Werte
  liegt nahe am wahren Effekt? Stelle den wahren Effekt auf +5 und schau noch einmal.
- Wechsle bei **Betrachte** zwischen **Beste** und **Schlechteste** und vergleiche die beiden Pfeile. Ist der Effekt
  symmetrisch? Erhöhe dann die ausgewählte Gruppe auf 30 % und senke sie auf 5 %: Je extremer die Auswahl, desto
  stärker der Zug zur Mitte.

</TryThis>

## Wie stark ist der Zug?

Schreibe den Umsatz jeder Person als Können plus Glück, wobei das Glück zwischen den Wochen unabhängig ist. Die
Korrelation zwischen den beiden Wochen ist der Anteil des Könnens an der Gesamtvarianz:

<Formula tex={String.raw`r = \frac{\sigma_{\text{Können}}^2}{\sigma_{\text{Können}}^2 + \sigma_{\text{Glück}}^2}`} />

Misst du beide Wochen in Standardeinheiten (z-Werten), dann wird eine Person, die in Woche 1 den Wert z<sub>1</sub>
hatte, in Woche 2 erwartungsgemäß

<Formula tex={String.raw`E[z_2 \mid z_1] = r \cdot z_1`} />

erreichen. Bei r = 0,5 liegt jemand, der 2 Standardabweichungen über dem Durchschnitt lag, in der nächsten Woche
erwartungsgemäß nur noch 1 darüber. Bei r = 1 regrediert nichts, bei r = 0 ist die Beste von gestern morgen nicht
besser als alle anderen. Die Kleinste-Quadrate-Gerade durch die Punktwolke hat ungefähr diese Steigung r (beide Wochen streuen gleich stark), deshalb ist sie
flacher als die gestrichelte Gerade y = x.

Regression zur Mitte taucht überall auf, wo du Fälle auswählst, weil sie extrem waren: Sportlerinnen und Sportler auf
dem Titelbild einer Zeitschrift, die danach schlechter spielen (der „Cover-Fluch“), die besten und schlechtesten
Segmente des letzten Monats, die diesen Monat durchschnittlicher aussehen, ein Team, das nach einem schlechten Quartal
mehr Aufmerksamkeit bekommt und im nächsten besser abschneidet. Greifst du bei den extremen Fällen ein, kannst du die
Wirkung deines Eingriffs nicht vom Zug zur Mitte trennen. Dafür brauchst du eine Kontrollgruppe, die zufällig aus
denselben extremen Fällen gezogen wird. Sie regrediert genauso stark, der Unterschied zwischen den Gruppen ist also
der echte Effekt.

**Fazit:** Extreme Ergebnisse sind zum Teil Glück, und Glück wiederholt sich nicht. Wenn du die besten oder
schlechtesten Fälle auswählst, rechne damit, dass sie sich beim nächsten Mal dem Durchschnitt nähern. Nur eine
zufällige Kontrollgruppe zeigt dir, was deine Maßnahme wirklich bewirkt hat.
