<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Einkommen, Ladezeiten von Seiten, Bestellwerte, Followerzahlen: Viele echte Messwerte sind **rechtsschief**. Die
meisten Werte sind klein, wenige sind riesig. Das Histogramm wird zu einem hohen Balken an der Achse mit einem langen,
dünnen Ausläufer, der Mittelwert liegt weit über dem Median, und ein Boxplot markiert eine ganze Reihe von
„Ausreißern".

Oft liegt die Ursache nicht an ein paar seltsamen Werten, sondern daran, wie die Daten entstehen: Effekte
_multiplizieren_ sich, statt sich zu addieren. Eine große Bestellung ist nicht 50 € mehr als eine normale, sondern
doppelt so groß. Der **Logarithmus** macht aus Multiplizieren ein Addieren. Er zieht die vielen kleinen Werte
auseinander und staucht die wenigen großen zusammen, und das Ergebnis ist oft ein ziemlich symmetrischer Hügel. Die
**Quadratwurzel** wirkt in dieselbe Richtung, nur sanfter.

Unten siehst du 500 Bestellwerte aus einem Onlineshop. Wechsle die Skala und beobachte, was mit dem Bild und den
Zahlen passiert.

<Simulation />

<TryThis>

- Merke dir bei **Keine** Mittelwert und Median. Wie weit liegen sie auseinander, und wie viele Bestellungen
  markiert der Boxplot als Ausreißer?
- Wechsle zu **Quadratwurzel**. Was passiert mit der Schiefe und der Zahl der Ausreißer? Ist der Hügel schon
  symmetrisch?
- Wechsle zu **log10**. Vergleiche Mittelwert und Median, die Schiefe und die Ausreißer noch einmal. Welche Skala
  beschreibt eine „typische" Bestellung am besten?
- Schau dir **Zurück in Euro** an: Wo landet das geometrische Mittel, nahe am arithmetischen Mittel oder nahe am
  Median? Warum können ein paar riesige Bestellungen den arithmetischen Mittelwert hochziehen, das geometrische
  Mittel aber kaum bewegen?
- Klicke bei **log10** mehrmals auf **Neuer Zufallslauf**. Wie stabil sind die Schiefe und die Zahl der Ausreißer?
  Schau dann auf das Bild mit dem Zahlenstrahl: Wie viele Euro steht ein Schritt auf der Log-Linie zwischen 1 und 10
  für, und wie viele zwischen 100 und 1.000?

</TryThis>

## Wann transformieren, und was danach sagen

Eine Transformation lohnt sich, wenn die Daten positiv und stark rechtsschief sind und die Effekte multiplikativ
wirken (Preise, Dauern, Followerzahlen). Dann liefert eine Log-Skala oft ein lesbares Bild, Kennzahlen, die nicht von
wenigen Werten dominiert werden, und später Modelle mit viel besseren Residuen. Können Werte 0 sein, existiert der
Logarithmus nicht; üblich ist der Ausweg log(x + 1), doch dann hängt das Ergebnis von der Einheit ab, in der du
misst, also sei vorsichtig damit.

Die Zahlen auf einer Log-Skala sind schwer zu lesen, übersetze sie also zurück. Auf der log10-Skala heißt ein
Unterschied von 1 „×10", ein Unterschied von 0,3 „etwa ×2". Der Mittelwert der Logarithmen, mit 10 hoch
zurückgerechnet, ist das **geometrische Mittel**. Bei einer logarithmischen Normalverteilung liegt es typischerweise
nahe am Median, nicht am arithmetischen Mittel:

<Formula tex={String.raw`\text{GM} = 10^{\,\overline{\log_{10} x}}`} />

Die **Schiefe** misst die Schieflage als Mittelwert der kubierten z-Werte. Sie ist 0 bei einer symmetrischen
Stichprobe, positiv bei einem langen rechten Ausläufer und negativ bei einem langen linken:

<Formula tex={String.raw`\text{Schiefe} = \frac{1}{n}\sum_{i=1}^{n}\left(\frac{x_i - \bar{x}}{s}\right)^{3}`} />

Eine Transformation ändert die Skala, nicht die Tatsachen. Ein echter Fehler in den Daten bleibt nach dem Logarithmus
ein Fehler, und eine extreme Bestellung bleibt extrem, sie sieht nur weniger so aus. Transformiere nicht nur, um ein
Problem verschwinden zu lassen: Frage zuerst, warum die Werte so stark streuen, und entscheide dann, welche Skala
deine Frage beantwortet.

**Fazit:** Sind deine Daten positiv und schief, weil sich Effekte multiplizieren, liefert die Log-Transformation ein
symmetrisches, lesbares Bild. Gib Ergebnisse in den ursprünglichen Einheiten an (geometrisches Mittel, Verhältnisse),
und nutze eine Transformation nie, um Werte zu verstecken, die du dir hättest ansehen sollen.
