<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Sortiere eine Liste von Gruppen nach einer Rate und sieh dir beide Enden an. Filialen nach Retourenquote, Regionen
nach Erkrankungsrate, Landingpages nach Conversion-Rate: Die besten und die schlechtesten sind meist die kleinsten.
Ein klassisches Beispiel sind Krebsraten in Landkreisen. Die Kreise mit den höchsten und die mit den niedrigsten
Nierenkrebsraten sind beide überwiegend klein und ländlich.

An diesen Orten passiert nichts Besonderes. Eine Rate, die auf wenigen Fällen beruht, schwankt einfach stärker: Ihre
Standardabweichung ist √(p(1−p)/n) und sinkt mit wachsendem n nur langsam. Eine Seite mit 20 Besuchern und einer
wahren Conversion-Rate von 5 % zeigt leicht 0 % oder 15 %. Eine Seite mit 20.000 Besuchern liegt immer nahe bei 5 %.

Ein **Funnel-Plot** (Trichterdiagramm) macht das sichtbar. Jede Gruppe ist ein Punkt, ihre Größe liegt auf der x-Achse,
ihre Rate auf der y-Achse. Die Kontrollgrenzen bilden einen Trichter, der mit der Gruppengröße enger wird. Nur Punkte
außerhalb des Trichters überraschen. Unten haben 80 Landingpages alle dieselbe wahre Conversion-Rate, und trotzdem
sieht die Rangliste wie ein Wettbewerb aus.

<Simulation />

<TryThis>

- Schau dir bei 80 gleichen Seiten (ohne echten Unterschied) die Top 5 und die letzten 5 an. Wie groß sind diese
  Seiten im Vergleich zur Median-Seite? Liegen sie im Trichter?
- Klicke mehrmals auf **Neuer Zufallslauf**. Bleibt dieselbe Seite oben? Welche Art von Seite ist es?
- Stelle **Seiten mit echtem Unterschied** auf 3 (Rate 1,5×). Werden die Rauten gefunden, liegen sie also außerhalb
  der 99,8-%-Grenzen? Welche Rauten bleiben verborgen, und welche kleinen gewöhnlichen Seiten sehen jetzt sogar besser
  aus als sie?
- Erhöhe die wahre Conversion-Rate von 5 % auf 20 %. Der Trichter wird absolut gesehen breiter, aber stehen am Ende der
  Rangliste immer noch kleine Seiten an beiden Enden?
- Zähle die Punkte außerhalb der 95-%-Grenzen und vergleiche mit der Anzeige. Ohne echten Unterschied erwartest du
  etwa 5 % der Seiten. Wie viele liegen außerhalb der 99,8-%-Grenzen (etwa 0,2 %, also meist keine)? Prüfe das über
  viele Läufe: Je mehr Grenzen du anschaust, desto mehr Zufallstreffer gibt es. Das ist das Problem des multiplen
  Testens.
- Erhöhe die Seitenzahl auf 200: Die 99,8-%-Grenzen erwischen gelegentlich eine Seite durch Zufall. Warum wächst die
  Zahl der Seiten außerhalb der 95-%-Grenzen mit der Seitenzahl?

</TryThis>

## Grenzen, die mit der Größe mitgehen

Hat eine Gruppe die wahre Rate p und n Beobachtungen, dann hat ihre beobachtete Rate die Standardabweichung

<Formula tex={String.raw`\mathrm{sd}(\hat p) = \sqrt{\frac{p\,(1-p)}{n}}`} />

Mit der Gesamtrate p<sub>0</sub> als Mitte sind die Trichtergrenzen diejenigen Raten, innerhalb derer eine Gruppe der
Größe n mit der gewählten Wahrscheinlichkeit bleibt, wenn sie nichts Besonderes ist:

<Formula tex={String.raw`p_0 \pm z\cdot\sqrt{\frac{p_0\,(1-p_0)}{n}}`} />

Nimm z = 1,96 für die 95-%-Grenzen und z = 3,09 für die 99,8-%-Grenzen. Weil n im Nenner steht, schrumpft die Breite des
Trichters mit 1/√n: Um sie zu halbieren, brauchst du viermal so viele Besucher. Die Grenzen nutzen die
Normalapproximation und sind deshalb grob, wenn n·p<sub>0</sub> klein ist (etwa unter 10 Conversions). Die untere Kurve
wird dann bei 0 % abgeschnitten.

Seiten außerhalb des Trichters verdienen einen genaueren Blick. Eine Seite mit extremer Rate innerhalb des Trichters
ist unauffällig, so gut sie in der Rangliste auch aussieht.

Das ist wichtig für A/B-Tests und Segmentanalysen. Wenn du deine Daten in Dutzende kleine Segmente aufteilst (Länder,
Geräte, Kampagnen) und das beste feierst, feierst du meist Rauschen. Bevor du aus einer Rangliste Schlüsse ziehst,
zeichne die Raten gegen die Größen. Später folgt der verwandte Effekt der Regression zur Mitte: Das Spitzensegment von
heute wird morgen höchstwahrscheinlich durchschnittlicher aussehen.

**Fazit:** Die höchsten und die niedrigsten Raten stammen meist aus den kleinsten Gruppen, weil kleine Stichproben
stärker schwanken. Betrachte eine Rate immer zusammen mit ihrer Größe und vertraue nur dem, was außerhalb des Trichters
liegt.
