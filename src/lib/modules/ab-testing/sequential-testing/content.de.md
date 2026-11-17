<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Das [Peeking-Problem](../peeking/) liegt nicht darin, dass du nachschaust – sondern darin, dass du beim ersten
p &lt; 0,05 stoppst, als hättest du nur ein einziges Mal geschaut. Die Lösung ist ein **gruppensequenzielles
Design**: Vor dem Start legst du die maximale Stichprobengröße und die Anzahl der Blicke **K** fest, und bei jedem
Blick vergleichst du z mit einer strengeren Grenze als 1,96.

Stell dir vor, du **verteilst deine 5 %**: Das Budget für falsche Gewinner wird auf die Blicke aufgeteilt. Eine
_Pocock_-Grenze verteilt es gleichmäßig – bei jedem Blick dasselbe strenge z. Eine _O'Brien–Fleming_-Grenze gibt
früh fast nichts aus (aus einer kleinen Stichprobe brauchst du erdrückende Belege) und hebt sich fast alles für das
Ende auf, wo die Grenze nahe bei 1,96 liegt.

<Simulation />

<TryThis>

- Starte mit **Kein Unterschied (A/A)**, **K = 5** und führe **1.000 Experimente** durch. Vergleiche die Rate
  falscher Gewinner der naiven Methode mit Pocock und O'Brien–Fleming. Welche bleiben nahe bei 5 %?
- Erhöhe **K auf 20**. Was passiert mit der naiven Methode? Und mit den Grenzen in der Tabelle – wie streng ist der
  erste Blick bei O'Brien–Fleming im Vergleich zu Pocock?
- Wechsle zu **Echter Effekt** (80 % Power für einen einzelnen Test am Ende). Vergleiche die Power: Was zahlst du
  für den Schutz vor dem Peeking? Beachte die zusätzliche Stichprobe für 80 % Power, die unter den Balken steht.
- Schau weiter beim echten Effekt auf die durchschnittlich verbrauchte Stichprobe. Wie weit liegen die
  sequenziellen Methoden unter dem Maximum – und welche spart mehr?
- Stelle **K = 1** ein. Warum stimmen jetzt alle drei Methoden überein?

</TryThis>

## Wie die Grenzen gewählt werden

Bei K gleichmäßig verteilten Blicken nutzt Pocock für alle Blicke eine Konstante, O'Brien–Fleming eine Grenze, die
wie 1/√k schrumpft. Die Konstante c wird so gewählt, dass die Wahrscheinlichkeit, unter H₀ _irgendeine_ Grenze zu
überschreiten, genau α beträgt:

<Formula tex={String.raw`\text{Pocock: } c_k = c \qquad\qquad \text{O'Brien–Fleming: } c_k = c\sqrt{K/k}`} />

<Formula tex={String.raw`P_{H_0}\bigl(\,|Z_k| \ge c_k \text{ für mindestens ein } k \le K\bigr) = \alpha`} />

Für c gibt es keine einfache geschlossene Formel, weil die z-Werte verschiedener Blicke korreliert sind – die Daten
von heute enthalten die von gestern. Die App bestimmt c durch numerische Integration. Der Preis für die strengen
Grenzen ist eine etwas größere maximale Stichprobe bei gleicher Power (siehe Balken); der Lohn ist, dass ein echter
Effekt den Test oft früher beendet.

Die Blicke müssen geplant sein. Kannst du nicht im Voraus sagen, wann du schaust, passen _Alpha-Spending-Funktionen_
(Lan–DeMets) die Grenzen laufend an, und _always-valid p-Werte_ (etwa der mSPRT) erlauben ständiges Überwachen.

**Fazit:** Frühes Schauen ist in Ordnung, wenn du dafür bezahlst – plane K im Voraus, nutze Grenzen, die die
Gesamtrate falscher Gewinner bei 5 % halten, und lass starke Effekte den Test früh beenden.
