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

Wechsle zu **Zwei Karten ziehen**, um Unabhängigkeit in einer Abfolge zu sehen. Du ziehst zwei Karten aus einem
52er-Kartenspiel, A ist „die erste Karte ist ein Ass“ und B ist „die zweite Karte ist ein Ass“. Legst du die erste
Karte zurück und mischst neu, ist die zweite Ziehung ein Neustart, genau wie ein zweiter Münzwurf, und
P(B | A) = P(B) = 4/52. Behältst du die erste Karte, verändert sich der Stapel: Nach einem Ass sind nur noch 3 Asse
unter 51 Karten, also P(B | A) = 3/51 ≈ 5,9 %, nach einem Nicht-Ass dagegen 4/51 ≈ 7,8 %. Die beiden Ziehungen sind
dann abhängig, obwohl P(B) ohne Blick auf die erste Karte weiterhin 4/52 ≈ 7,7 % beträgt.

Wechsle zu **Ziegenproblem**, einem Klassiker, bei dem die bedingte Wahrscheinlichkeit überrascht. Du wählst eine von
drei Türen, hinter einer steht ein Auto. Der Moderator, der weiß, wo es steht, öffnet eine Tür mit einer Ziege und
bietet dir den Wechsel an. Bleiben gewinnt mit der Wahrscheinlichkeit 1/3, Wechseln mit 2/3. Die Intuition sagt „zwei
Türen übrig, also 50:50“, doch die Wahl des Moderators ist nicht zufällig: Er muss das Auto und deine Tür vermeiden.
Hast du zuerst das Auto gewählt (1/3), darf er irgendeine Ziegentür geschlossen lassen; war es eine Ziege (2/3), muss
er die Autotür geschlossen lassen. Die geschlossen gelassene Tür enthält also Information, und die Bedingung darauf
verschiebt die Wahrscheinlichkeit auf 2/3. Erhöhe die Anzahl der Türen: Der Moderator öffnet alle bis auf eine
weitere Tür, Bleiben gewinnt mit 1/n, Wechseln mit (n − 1)/n.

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

- Wechsle zu **Zwei Karten ziehen**, wähle **mit Zurücklegen** und die Bedingung **erstes Ass**. Der Anteil von
  Assen an zweiter Stelle liegt bei etwa 4/52 ≈ 7,7 %, genauso wie ohne Bedingung. Wähle nun **ohne Zurücklegen**:
  Der exakte Wert fällt auf 3/51 ≈ 5,9 %, und das Urteil kippt zu „nicht unabhängig“.
- Drücke ohne Zurücklegen mehrmals **1.000 neue Paare ziehen** mit der Bedingung **erstes Ass**. Bei etwa 7,7 % aller
  Paare steht ein Ass an zweiter Stelle, aber nur bei etwa 5,9 % derer, die mit einem Ass beginnen. Warum schwankt der
  simulierte Anteil noch deutlich um den exakten Wert? (Nur etwa 77 der 1.000 Paare beginnen mit einem Ass, der Anteil
  beruht also auf wenigen Paaren.)
- Wechsle zu **Ziegenproblem** und spiel zehn Runden von Hand, immer mit Wechseln. Spiel dann zehn Runden und bleib
  immer. Vergleiche deine Zähler, drücke dann **+1.000 Spiele** und vergleiche mit 1/3 und 2/3.
- Stelle die Türen auf **10**. Bleiben gewinnt weiterhin mit 1/10, Wechseln aber nun mit 9/10. Warum macht das Öffnen
  von 8 Türen die letzte geschlossene Tür so wertvoll?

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
