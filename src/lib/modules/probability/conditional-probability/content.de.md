<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

„Die meisten Käufer nutzen ein Smartphone“ und „Die meisten Smartphone-Nutzer kaufen“ klingen ähnlich, sind aber
verschiedene Aussagen. Die erste geht von den Käufern aus und fragt, wie viele von ihnen mobil unterwegs sind. Die
zweite geht von den mobilen Besuchern aus und fragt, wie viele von ihnen kaufen. Eine **bedingte Wahrscheinlichkeit**
macht das präzise: P(A | B) ist die Wahrscheinlichkeit von A, wenn du nur die Fälle betrachtest, in denen B
eingetreten ist. In der Tabelle unten heißt das: in eine Zeile oder Spalte hineinzoomen.

<Simulation />

<TryThis>

- Wähle die Bedingung **mobil** und lies den Anteil der Käufer ab. Wähle dann **gekauft** und lies den Anteil der
  mobilen Besucher ab. Beide Zahlen beziehen sich auf dieselben 18 mobilen Käufer, beantworten aber verschiedene
  Fragen. Vergleiche sie mit P(gekauft | mobil) und P(mobil | gekauft) im Formelkasten.
- Wähle **Desktop**. Was ist größer, P(gekauft | Desktop) oder P(gekauft | mobil)? Woran siehst du das im Mosaikplot,
  wo das orange Segment in den beiden Spalten unterschiedlich hoch ist?
- Drücke **Unabhängig machen**. Die orangen Segmente sind jetzt in beiden Spalten gleich hoch, P(gekauft | mobil) ist
  gleich P(gekauft), und die Bedingung auf ein Gerät ändert den Kaufanteil nicht mehr. Wähle dann die Bedingung
  **gekauft**: Der Anteil mobiler Besucher unter den Käufern ist genauso groß wie unter allen Besuchern.
- Drücke **Zurücksetzen**, erhöhe dann den Anteil mobiler Besucher auf 90 % und lass die Quoten unverändert. Welche
  bedingten Wahrscheinlichkeiten bleiben gleich, welche ändern sich? Die meisten Käufer sind jetzt mobil unterwegs,
  obwohl nur 3 % der mobilen Besucher kaufen.

</TryThis>

## Von der Tabelle zu den Formeln

Die Zellen der Tabelle sind gemeinsame Wahrscheinlichkeiten wie P(gekauft ∩ mobil), die Wahrscheinlichkeit, dass
beides eintritt. Die Bedingung auf B teilt durch die Wahrscheinlichkeit von B und skaliert damit die gewählte Zeile
oder Spalte so, dass sie wieder 100 % ergibt:

<Formula tex={String.raw`P(A \mid B) = \frac{P(A \cap B)}{P(B)}`} />

Umgestellt ergibt das die Multiplikationsregel für die Wahrscheinlichkeit, dass beide Ereignisse eintreten:

<Formula tex={String.raw`P(A \cap B) = P(B)\cdot P(A \mid B) = P(A)\cdot P(B \mid A)`} />

Beide Bedingungsrichtungen haben denselben Zähler P(A ∩ B), teilen aber durch verschiedene Summen. Deshalb gilt im
Allgemeinen P(A | B) ≠ P(B | A). (Der Satz von Bayes ist die Regel, die das eine in das andere umrechnet.)

Zwei Ereignisse sind **unabhängig**, wenn das Wissen über das eine die Wahrscheinlichkeit des anderen nicht ändert:

<Formula tex={String.raw`P(A \mid B) = P(A) \iff P(A \cap B) = P(A)\cdot P(B)`} />

Hier sind die Ereignisse genau dann unabhängig, wenn beide Geräte dieselbe Kaufquote haben. Münzwürfe sind unabhängig:
Der erste Wurf ändert nichts an der Chance auf Kopf beim zweiten. Karten ohne Zurücklegen zu ziehen ist es nicht: Die
erste Karte verändert, was noch im Stapel ist.

**Fazit:** P(A | B) heißt „auf B einschränken und den Anteil von A nehmen“. Es unterscheidet sich meist von P(B | A)
und von P(A), und A und B sind genau dann unabhängig, wenn die Bedingung auf B die Wahrscheinlichkeit von A
unverändert lässt.
