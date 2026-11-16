<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Wie viele verschiedene Eiswaffeln kannst du bestellen? Das hängt von zwei Fragen ab: Zählt die Reihenfolge der Kugeln (Vanille oben auf Schoko ist nicht dieselbe Waffel wie Schoko oben auf Vanille), und darf eine Sorte doppelt vorkommen? Aus diesen zwei Ja/Nein-Fragen ergeben sich vier Zählfälle. Unten wählst du die Sorten n und die Kugeln k, und jede Möglichkeit wird als Reihe farbiger Kreise aufgelistet.

<Simulation />

Stelle das Beispiel auf **Geburtstagsproblem**: Wie wahrscheinlich ist es, dass in einem Raum mit n Personen mindestens zwei am selben Tag Geburtstag haben? Zähle das Gegenteil. Person 1 kann jeden der 365 Tage haben, Person 2 muss 1 Tag vermeiden, Person 3 muss 2 vermeiden und so weiter. Das ist der Fall „Reihenfolge zählt, ohne Wiederholung“ aus der Tabelle, 365·364⋯(365 − n + 1), geteilt durch alle 365<sup>n</sup> gleich wahrscheinlichen Geburtstagslisten (Reihenfolge zählt, Wiederholung erlaubt). Die Kurve überschreitet 50 % schon bei 23 Personen, weil 23 Personen C(23, 2) = 253 Paare bilden und jedes Paar übereinstimmen kann.

<TryThis>

- Stelle **n = 4, k = 2** ein, Wiederholung **aus**. Vergleiche „Reihenfolge zählt“ mit „Reihenfolge egal“. Warum ist die zweite Anzahl genau halb so groß wie die erste? (Jedes Paar verschiedener Sorten lässt sich auf 2! = 2 Arten anordnen.)
- Schalte nun die **Wiederholung ein**, bei egaler Reihenfolge. Welche Möglichkeiten kommen im Vergleich zu vorher hinzu? Wie viele sind es, und warum passt das zu C(n, 2) + n?
- Stelle **n = 12** und **k = 6** ein, mit Reihenfolge und Wiederholung, und vergleiche mit den anderen drei Fällen in der Tabelle. Wie weit liegen sie im logarithmischen Diagramm auseinander?
- Fahre mit der Maus über das Diagramm: Mit jeder zusätzlichen Kugel wird die Anzahl mit Wiederholung mit n multipliziert. Wie sieht das auf einer logarithmischen Achse aus?
- Beim Lotto werden 6 Zahlen aus 49 gezogen, ohne Reihenfolge und ohne Wiederholung. Wie viele Tippreihen gibt es? Welches Feld der Tabelle ist das? (Siehe den Kasten unter dem Diagramm.)
- Eine vierstellige PIN entspricht n = 10, k = 4, mit Reihenfolge und Wiederholung. Welche Formel liefert ihre 10.000 Möglichkeiten?
- Verschiebe **n** auf 22 und 23. Bei welcher Größe überschreitet die blaue Kurve die gestrichelte 50-%-Linie? Wie viele Paare gibt es dann im Raum?
- Vergleiche die blaue und die orange Kurve bei n = 23. Warum ist „jemand hat an _deinem_ Geburtstag Geburtstag“ viel unwahrscheinlicher als „irgendwelche zwei haben am selben Tag Geburtstag“? (Nur n − 1 Paare betreffen dich, insgesamt gibt es aber C(n, 2) Paare.)
- Drücke bei n = 23 ein paar Mal auf **Neuer Raum** und dann auf **1.000 Räume simulieren**. Wie nah kommt der simulierte Anteil dem exakten Wert?

</TryThis>

## Die vier Zählformeln

Wähle k Objekte aus n. Mit Reihenfolge und mit Wiederholung kann jede der k Positionen jedes der n Objekte enthalten:

<Formula tex={String.raw`n \cdot n \cdots n = n^{k}`} />

Mit Reihenfolge, aber ohne Wiederholung bleibt nach jeder Wahl ein Objekt weniger übrig, die Auswahl schrumpft also von n auf n − k + 1:

<Formula tex={String.raw`n\,(n-1)\cdots(n-k+1) = \frac{n!}{(n-k)!}`} />

Ist die Reihenfolge egal, wurde jede Auswahl von k verschiedenen Objekten k!-mal gezählt, einmal pro Anordnung. Teilt man durch k!, erhält man den Binomialkoeffizienten:

<Formula tex={String.raw`\binom{n}{k} = \frac{n!}{k!\,(n-k)!}`} />

Ohne Reihenfolge, aber mit Wiederholung ergibt sich ein Binomialkoeffizient mit verschobener oberer Zahl:

<Formula tex={String.raw`\binom{n+k-1}{k}`} />

Die letzte Formel ist am wenigsten offensichtlich. Schreibst du eine Auswahl als k Kugeln und n − 1 Trennstriche zwischen den Sorten, musst du nur noch wählen, welche der n + k − 1 Symbole Kugeln sind. Die Fakultät n! wächst schneller als jede Potenz, deshalb explodieren alle vier Anzahlen so schnell, wenn n oder k steigt. Der Binomialkoeffizient C(n, k) ist dieselbe Zahl wie in der Binomialverteilung, wo er die Möglichkeiten zählt, k Erfolge auf n Versuche zu verteilen.

Beim Geburtstagsproblem wird die Anzahl „ohne Wiederholung“ durch die Anzahl „mit Wiederholung“ geteilt, und das Ergebnis ist eins minus dieser Anteil:

<Formula tex={String.raw`P(\text{gemeinsam}) = 1 - \frac{365 \cdot 364 \cdots (365-n+1)}{365^{n}} = 1 - \frac{365!}{(365-n)!\,365^{n}}`} />

**Merke:** Frage dich zweierlei: Zählt die Reihenfolge, und dürfen sich Objekte wiederholen? Daraus ergibt sich die passende Formel: n<sup>k</sup>, n!/(n−k)!, C(n+k−1, k) oder C(n, k). Die Anzahlen wachsen so schnell, dass Auflisten schon nach wenigen Schritten unmöglich wird – genau dafür gibt es Formeln.
