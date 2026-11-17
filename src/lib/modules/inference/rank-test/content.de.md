<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Der t-Test vergleicht Mittelwerte, und ein Mittelwert lässt sich leicht verschieben: Ein extremer Wert zieht ihn weg und
bläht gleichzeitig die Standardabweichung auf. Der Test sieht dann einen größeren Unterschied, aber ein noch größeres
Rauschen, und sein Urteil kann wegen eines einzigen Nutzers kippen.

Ein **Rangtest** umgeht das Problem, indem er die Werte wegwirft und nur ihre Reihenfolge behält. Sortiere alle Nutzer
beider Designs gemeinsam von schnell nach langsam und gib jedem einen Rang: 1 für den schnellsten, 2 für den nächsten
und so weiter. Ein Ausreißer kann höchstens den letzten Rang bekommen, egal ob er 90 oder 900 Sekunden gebraucht hat.
Der **Mann-Whitney-U-Test** (auch Wilcoxon-Rangsummentest) fragt dann, ob die Ränge von B systematisch höher oder
niedriger liegen als die von A.

Unten stehen die Bearbeitungszeiten von je 10 Nutzern pro Design. B ist schneller, der Effekt B − A ist also negativ,
und beide Tests sind sich einig. Füge jetzt einen abgelenkten Nutzer zu B hinzu.

<Simulation />

<TryThis>

- Klicke auf **Ausreißer zu B hinzufügen**. Vergleiche die beiden Ergebniskarten: Was passiert mit dem p-Wert des
  Welch-t-Tests, und was mit dem p-Wert des Mann-Whitney-Tests?
- Sieh dir die Rangreihe an. Welchen Rang bekommt der Ausreißer, und wie stark hat sich die Rangsumme von B gegenüber
  vorher verändert? Ziehe den Ausreißer nun von 180 s auf 80 s herunter: Merkt der Rangtest etwas?
- Sieh dir das Paargitter an. Zähle in einer Zeile von A die gefärbten Zellen: Das ist die Zahl der B-Nutzer, die
  langsamer waren als dieser A-Nutzer. Warum fügt der Ausreißer nur eine Spalte hinzu, und warum kann er nie mehr
  hinzufügen?
- Klicke auf **Zurücksetzen** und ziehe einige B-Punkte nach rechts über die A-Punkte, bis sich die Gruppen überlappen.
  Wie bewegen sich U und die geschätzte P(B &gt; A) auf die „Nichts-los“-Werte 50 und 0,5 zu?
- Klicke einige Male auf **Neue Stichprobe**, ohne Ausreißer. Beide Tests stimmen meist überein. Ist einer von ihnen bei
  sauberen, glockenförmigen Daten wie diesen meist etwas überzeugender (kleineres p)?

</TryThis>

## Was U zählt

Nimm jedes mögliche Paar aus einem Nutzer von A und einem von B: hier 10 × 10 = 100 Paare. In wie vielen davon ist B der
größere Wert (der langsamere Nutzer)? Diese Anzahl ist die Prüfgröße U. Gleichstände zählen halb. Genau das zeigt das
Paargitter, und du erhältst sie auch aus der Rangsumme von B, R<sub>B</sub>, bei n<sub>A</sub> und n<sub>B</sub>
Nutzern pro Gruppe:

<Formula tex={String.raw`U_B = R_B - \frac{n_B(n_B + 1)}{2}`} />

Teilst du durch die Zahl der Paare, erhältst du U<sub>B</sub> / (n<sub>A</sub> n<sub>B</sub>), eine Schätzung der
Wahrscheinlichkeit, dass ein zufälliger Nutzer von B langsamer ist als ein zufälliger Nutzer von A, P(B &gt; A) (plus die
halbe Wahrscheinlichkeit eines Gleichstands). 0,5 bedeutet kein Unterschied, 0 oder 1 vollständige Trennung. Darum geht es
dem Test eigentlich: nicht „ist der Mittelwert größer?“, sondern „ist B typischerweise größer?“. Nur wenn beide
Verteilungen dieselbe Form haben und sich um eine Verschiebung unterscheiden, wird daraus ein Vergleich der Mediane.

Ist nichts los, wird U bei etwa der Hälfte der Paare erwartet, und seine Streuung ergibt sich allein aus den Rängen. Mit
einer Normalapproximation erhältst du den p-Wert:

<Formula tex={String.raw`E[U] = \frac{n_A n_B}{2}, \qquad \operatorname{Var}(U) = \frac{n_A n_B (n + 1)}{12}, \qquad z = \frac{U - E[U]}{\sqrt{\operatorname{Var}(U)}}`} />

mit n = n<sub>A</sub> + n<sub>B</sub>. Die Rechnung oben verwendet eine kleine Stetigkeitskorrektur und korrigiert die
Varianz bei Gleichständen.

## Wann welcher Test

Greife zu einem Rangtest bei kleinen Stichproben, wenn die Form der Daten unklar ist, bei **ordinalen** Daten wie
Bewertungen von 1 bis 5 (der Abstand zwischen 4 und 5 ist nicht wirklich eine Zahl) und immer dann, wenn starke
Ausreißer zu deinen Daten gehören. Der Preis ist eine andere Fragestellung und ein wenig Trennschärfe: Bei sauberen,
normalverteilten Daten ist der Rangtest nur geringfügig schwächer als der t-Test (etwa 95 % Effizienz), lässt sich aber
auch nicht von Ausreißern täuschen.

Der t-Test bleibt das richtige Werkzeug, wenn dich Mittelwerte interessieren. Umsatz pro Besucher ist das klassische
Beispiel: Ein paar große Bestellungen sind kein Rauschen, sie sind das Geld, und ein Test, der ignoriert, wie groß sie
sind, würde eine andere Frage beantworten (siehe das Modul zum Umsatz-t-Test). Bei großen Stichproben ist der t-Test
auch gegenüber nicht normalverteilten Daten robust, weil der Mittelwert vieler Werte ohnehin nahezu normalverteilt ist.
Für einen Test, der mit jeder beliebigen Kennzahl funktioniert, siehe das Modul zum Permutationstest.

**Fazit:** Ein Rangtest ersetzt Werte durch ihre Reihenfolge, deshalb kann ein extremer Wert einen Rang nur um einen
Schritt verändern. Er fragt, ob B typischerweise größer ist, nicht ob sein Mittelwert es ist, und kostet bei sauberen
Daten kaum Trennschärfe. Nutze ihn bei kleinen Stichproben, Bewertungen und Ausreißern; bleib beim t-Test, wenn der
Mittelwert die Größe ist, die dich interessiert.
