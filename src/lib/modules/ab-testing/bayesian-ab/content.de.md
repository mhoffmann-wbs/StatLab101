<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein p-Wert beantwortet eine Frage von hinten: Wie überraschend wären diese Daten, wenn es keinen Unterschied gäbe?
Meist willst du aber die Frage in die andere Richtung beantworten: Wie wahrscheinlich ist es nach den Daten, dass B
besser ist, und um wie viel?

Genau das leistet der **bayessche** Ansatz. Du beschreibst, was du über eine Conversion-Rate glaubst, als Kurve. Vor
dem Test ist das die **Prior**. Jeder Besucher, der kauft oder nicht kauft, formt sie um, und heraus kommt die
**Posterior**. Mit genügend Daten wird die Kurve schmal: Du kennst die Rate recht genau.

Unten läuft das Experiment aus dem A/B-Test-Simulator noch einmal Tag für Tag, aber du liest es anders. Das obere
Diagramm zeigt, was du über beide Conversion-Raten glaubst, das mittlere, was du über den relativen Uplift von B
glaubst, und das untere, wie sich die Wahrscheinlichkeit entwickelt, dass B besser ist.

<Simulation />

<TryThis>

- Drücke mit den Standardeinstellungen ein paar Mal **Nächster Tag**. Beobachte die beiden Kurven: Sie werden schmaler
  und wandern zu den wahren Raten von 10 % und 11 %. Was sagt dir eine schmale Kurve, was die beobachtete Rate
  allein nicht sagt?
- Lass 30 Tage laufen und vergleiche **P(B &gt; A)** mit dem **p-Wert des z-Tests** für dieselben Daten. Beide können
  „gut“ aussehen, aber sie beantworten verschiedene Fragen. Warum ist P(B &gt; A) nicht einfach 1 minus p-Wert?
- Setze den Uplift auf 0 % – es gibt nichts zu finden – und drücke **30 Tage laufen**, dann **Neuer Zufallslauf**,
  viele Male. Wie oft überschreitet die untere Linie irgendwann 95 %, obwohl A und B gleich sind? Was heißt das für
  eine Regel wie „stoppe, sobald P(B &gt; A) &gt; 95 %“? (Vergleiche das Modul zum Peeking.)
- Wähle **Informiert** mit Stärke 2.000 und geh zu Tag 1. Vergleiche die Kurven mit denen des flachen Priors am selben
  Tag. Geh dann zu Tag 30. Wo ist der Prior noch sichtbar, und wo haben die Daten übernommen?
- Stelle den wahren Uplift auf −10 % und beobachte den **erwarteten Verlust bei Wahl von B**. Das ist die Conversion-Rate,
  auf die du im Mittel verzichtest, wenn du B nimmst. Nach wie vielen Tagen fällt er für die bessere Wahl unter
  0,05 Prozentpunkte? Wäre das eine sinnvolle Stoppregel?
- Setze die Besucher pro Tag auf 5.000 und den Uplift auf +2 %. Wie verändert sich das Glaubwürdigkeitsintervall des
  Uplifts im Vergleich zu 500 Besuchern pro Tag nach gleich vielen Tagen?

</TryThis>

## Vom Prior zum Posterior

Conversion-Raten liegen zwischen 0 und 1, und die **Beta-Verteilung** ist die passende Kurvenfamilie dazu. Starte mit
einer Beta-Prior und beobachte x Conversions bei n Besuchern. Das Update ist eine einfache Addition (die Beta-Prior ist
_konjugiert_ zu binomialen Daten):

<Formula tex={String.raw`p \sim \text{Beta}(a, b) \quad\Longrightarrow\quad p \mid \text{Daten} \sim \text{Beta}(a + x,\; b + n - x)`} />

Beta(1, 1) ist flach und sagt „keine Ahnung“. Beta(a, b) mit a + b = 200 wirkt wie 200 Besucher, die du vor dem Test
gesehen hast. Mache das für beide Varianten getrennt, und du erhältst zwei Posteriors. Daraus liest du ab:

<Formula tex={String.raw`P(p_B > p_A) = \iint_{p_B > p_A} f_A(p_A)\, f_B(p_B)\, dp_A\, dp_B`} />

die Wahrscheinlichkeit, dass B besser ist, und den **erwarteten Verlust** bei Wahl von B, also die Conversion-Rate, auf
die du im Mittel verzichtest, falls B in Wahrheit schlechter ist (und nichts, falls B besser ist):

<Formula tex={String.raw`\mathbb{E}[\text{Verlust}_B] = \mathbb{E}\big[\max(p_A - p_B,\, 0)\big]`} />

Die Seite berechnet P(B &gt; A) durch numerische Integration und prüft den Wert mit 20.000 Zufallsziehungen aus beiden
Posteriors. Dieselben Ziehungen liefern das **95-%-Glaubwürdigkeitsintervall** des relativen Uplifts
(p<sub>B</sub> − p<sub>A</sub>) / p<sub>A</sub>: den Bereich, der den Uplift mit 95 % Wahrscheinlichkeit enthält,
gegeben die Daten und die Prior.

## Ein ehrlicher Vergleich

Die bayesschen Zahlen lassen sich leichter lesen als ein p-Wert. „B ist mit 93 % Wahrscheinlichkeit besser“ ist ein
Satz, mit dem ein Produktteam arbeiten kann, und der erwartete Verlust sagt, was eine falsche Entscheidung kostet.
Umsonst sind sie aber nicht:

- **Die Prior zählt bei wenig Daten.** Nach einem Tag bestimmt eine starke Prior das Bild noch. Mit mehr Daten
  verblasst sie, aber eine schlecht gewählte Prior kann lange in die Irre führen.
- **Ein Glaubwürdigkeitsintervall ist kein Konfidenzintervall.** Es sagt, wo die Rate bei dieser Prior wahrscheinlich
  liegt. Ein Konfidenzintervall ist eine Aussage über das Verfahren bei vielen wiederholten Experimenten.
- **Peeking schadet weiterhin.** Wenn du beim ersten Mal stoppst, dass P(B &gt; A) über 95 % liegt, erklärst du bei
  Gleichheit viel öfter als in 5 % der Fälle einen Gewinner. Eine Wahrscheinlichkeit erlaubt nicht, hundertmal
  hinzuschauen und im besten Moment aufzuhören. Lege die Stoppregel vorher fest, etwa eine feste Stichprobengröße oder
  eine Grenze für den erwarteten Verlust, und prüfe in einer Simulation, wie sie sich verhält.

**Fazit:** Bayessche A/B-Tests machen aus Daten Überzeugungen: eine Posterior für jede Rate, die Wahrscheinlichkeit,
dass B besser ist, und den erwarteten Verlust einer falschen Wahl. Das beantwortet die Geschäftsfrage direkter als ein
p-Wert, hängt aber von der Prior ab und macht frühes Stoppen nicht sicher.
