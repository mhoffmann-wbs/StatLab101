<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Angenommen, das Design, das ein Besucher gesehen hat, spielt überhaupt keine Rolle. Dann sind die Bezeichnungen „A“ und
„B“ nur Aufkleber: Jeder Besucher wäre gleich lange auf der Seite geblieben, egal welchen Aufkleber er bekommen hat.
Stimmt das, dann war jede andere Verteilung der acht A- und acht B-Aufkleber auf die 16 Besucher genauso
wahrscheinlich.

Genau das machst du jetzt: Wirf die 16 Zeiten zusammen, verteile die Bezeichnungen zufällig neu und berechne den
Unterschied zwischen den Gruppen. Wiederhole das tausendfach. Die gesammelten Differenzen zeigen, was allein der Zufall
hervorbringt – eine Nullverteilung, die aus deinen eigenen Daten entsteht. Der p-Wert ist der Anteil der Mischungen,
deren Differenz mindestens so extrem ist wie die tatsächlich beobachtete. Eine Glockenkurve wird dabei nirgends
vorausgesetzt.

Unten stehen die Verweildauern von 16 Besuchern. Mische einmal und sieh dir die dritte Zeile an, dann lass den Computer
das 1.000-mal erledigen.

<Simulation />

<TryThis>

- Klicke einige Male auf **Einmal mischen**. Die Werte bleiben gleich, nur die Farben ändern sich. Wie verhält sich die
  Differenz B − A einer Mischung zur beobachteten? Ist eine Mischung auch mal größer?
- Klicke auf **1.000× mischen** und lies den Permutations-p-Wert ab. Wie viele Mischungen waren mindestens so extrem wie
  die beobachtete Differenz? Klicke noch einmal: Wie stark bewegt sich der p-Wert noch?
- Vergleiche den Permutations-p-Wert mit dem des Welch-t-Tests. Beide beantworten dieselbe Frage auf unterschiedlichem
  Weg – liegen sie nah beieinander?
- Ziehe den größten B-Wert (95 s) auf 120 s. Wechsle dann zwischen **Differenz der Mittelwerte** und **Differenz der
  Mediane**. Welche Kennzahl reagiert auf diesen einen Ausreißer, welche kaum?
- Ziehe die B-Punkte mitten zwischen die A-Punkte, bis sich die Gruppen überlappen. Was passiert mit der beobachteten
  Differenz und dem p-Wert? Schiebe sie dann wieder auseinander.
- Wechsle zwischen **zweiseitig**, **B &gt; A** und **B &lt; A**. Welche Balken sind jeweils markiert, und warum halbiert sich
  der p-Wert ungefähr bei der passenden einseitigen Alternative?

</TryThis>

## Die Mischungen zählen

R sei die Zahl der Mischungen und k die Zahl derer, deren Differenz mindestens so extrem ist wie die beobachtete. Die
beobachtete Aufteilung der Daten ist selbst eine mögliche Aufteilung und zählt deshalb mit:

<Formula tex={String.raw`p = \frac{k + 1}{R + 1}`} />

Bei einem zweiseitigen Test wird k in Richtung der beobachteten Differenz gezählt, und der p-Wert ist das Doppelte des
kleineren der beiden einseitigen Werte (höchstens 1). Bei 16 Besuchern in zwei Gruppen zu je 8 gibt es nur
<Formula inline tex={String.raw`\binom{16}{8} = 12.870`} /> verschiedene Aufteilungen. Du könntest sie alle durchgehen, und der
p-Wert wäre exakt. Das zufällige Mischen ist eine Abkürzung, die diesen exakten Wert annähert – je mehr Mischungen, desto
stabiler die Näherung.

Die Kennzahl darfst du frei wählen. Oben stehen Differenz der Mittelwerte und der Mediane zur Wahl, aber alles, was sich
für zwei Gruppen berechnen lässt, funktioniert: ein getrimmter Mittelwert, ein Verhältnis, ein Unterschied im 90. Perzentil. Das ist die Stärke des Permutationstests: Er braucht keine Formel für die Verteilung der Kennzahl und
funktioniert bei kleinen Stichproben und schiefen Daten wie diesen Verweildauern.

Er hat eine Voraussetzung: Unter der Nullhypothese müssen die Gruppenbezeichnungen **austauschbar** sein. Bei einem
A/B-Test mit zufälliger Zuteilung ist das von vornherein erfüllt, denn eine Münze hat entschieden, wer welches Design
sieht. Unterscheiden sich die Gruppen auf andere Weise (etwa wurde A morgens und B abends gezeigt), beantwortet das
Mischen der Bezeichnungen deine Frage nicht.

**Fazit:** Wenn die Gruppenzuordnung unter der Nullhypothese keine Rolle spielt, mische sie neu. Die gemischten
Differenzen sind deine Nullverteilung, und der Anteil der Mischungen, die mindestens so extrem sind wie dein Ergebnis,
ist der p-Wert – ganz ohne Annahme über die Form der Daten.
