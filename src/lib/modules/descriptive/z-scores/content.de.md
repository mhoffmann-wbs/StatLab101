<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Sind 68 Punkte ein gutes Ergebnis? Das kommt darauf an. In einer Prüfung, in der die Klasse im Schnitt 60 Punkte holt,
ist es stark, in einer mit Klassenschnitt 75 nicht. Ein Rohwert sagt ohne seine Verteilung wenig: Du musst wissen, wo die
Mitte liegt und wie weit die Werte typischerweise davon abweichen.

Der **z-Wert** beantwortet beides auf einmal. Er zählt, wie viele Standardabweichungen ein Wert über (positiv) oder unter
(negativ) dem Mittelwert liegt. Weil die Einheit „Standardabweichungen“ statt Punkte, Minuten oder Euro ist, lassen sich
Werte von völlig verschiedenen Skalen vergleichen.

Unten hast du 68 Punkte in einer Statistikprüfung und 81 in einer Sprachprüfung erreicht. Die oberen Diagramme zeigen
die Rohpunkte je Klasse, das untere Diagramm legt beide Klassen auf eine gemeinsame z-Achse.

<Simulation />

<TryThis>

- Vergleiche die beiden Rohergebnisse mit den beiden z-Werten. Welche Prüfung ist relativ besser, und deutet schon der
  Rohwert allein auf dieselbe Antwort?
- Ziehe die Punkte der Sprachklasse enger zusammen, sodass ihre Standardabweichung schrumpft. Was passiert mit deinem
  z-Wert in Sprache, obwohl deine 81 Punkte gleich bleiben?
- Schiebe deinen Statistik-Regler auf den Klassenmittelwert. Welchen z-Wert bekommst du, und wo liegt deine Markierung
  auf der z-Achse?
- Ziehe einen einzelnen Punkt weit von seiner Klasse weg. Was passiert mit Mittelwert und Standardabweichung, und wie
  groß ist der z-Wert dieses Punkts? Würdest du ihn ungewöhnlich nennen?
- Vergleiche den Anteil der Klasse bis zu dir mit Φ(z). Bei einer glockenförmigen Klasse liegen sie dicht beieinander.
  Ziehe die Punkte zu einem schiefen Haufen: Passt Φ(z) dann noch?

</TryThis>

## Vom Wert zum z-Wert

<Formula tex={String.raw`z = \frac{x - \bar{x}}{s}`} />

Der Zähler verschiebt den Wert so, dass der Mittelwert zu 0 wird, der Nenner skaliert so, dass eine Standardabweichung zu
1 wird. Auf einen ganzen Datensatz angewendet entsteht ein neuer Datensatz mit Mittelwert 0 und Standardabweichung 1.
Deshalb sind die beiden Klassen im unteren Diagramm auf derselben Linie zentriert und gleich breit.

So liest du einen z-Wert: z = 0 ist genau durchschnittlich, z = +1 liegt eine Standardabweichung darüber, z = −2 zwei
darunter. **Sind die Daten ungefähr glockenförmig**, liegen etwa 68 % der Werte innerhalb von ±1 und etwa 95 %
innerhalb von ±2; z = 2 ist dann schon ungewöhnlich, und der Anteil darunter beträgt etwa Φ(z), die
Verteilungsfunktion der Standardnormalverteilung (siehe Modul zur Normalverteilung). Das ist die Anzeige „Bei
Normalverteilung“. Der „Anteil der Klasse bis zu dir“ zählt dagegen die tatsächliche Klasse und braucht diese Annahme
nicht.

Das Standardisieren verschiebt und skaliert nur; es **ändert die Form** der Verteilung nicht. Eine schiefe Verteilung
bleibt schief, und z-Werte machen Daten nicht normalverteilt. Bei einer schiefen Klasse kann die Faustregel mit Φ(z)
danebenliegen, während der tatsächliche Anteil weiterhin stimmt.

Wo z-Werte sonst vorkommen: Die gängige Ausreißerregel markiert Werte mit |z| &gt; 3 (siehe Modul Ausreißer), und der
Korrelationskoeffizient ist das mittlere Produkt der beiden standardisierten Variablen (siehe die Korrelationsmodule).

## Fazit

Ein z-Wert sagt, wie viele Standardabweichungen ein Wert vom Mittelwert entfernt ist. Er bringt Werte verschiedener
Skalen auf eine gemeinsame Grundlage, sodass du sie vergleichen kannst. Er erhält die Form der Verteilung und lässt
sich nur bei ungefähr normalverteilten Daten verlässlich in ein Perzentil übersetzen.
