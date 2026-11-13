<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Jeden Morgen öffnest du das Dashboard deines laufenden A/B-Tests. Heute ist B „signifikant“ – also stoppst du den
Test und rollst B aus. Klingt vernünftig, hat aber einen Haken: Jeder Blick ist eine weitere Gelegenheit für den
Zufall, den p-Wert unter die Linie zu schieben, und der p-Wert wandert beim Eintreffen der Daten auf und ab.

Um zu sehen, wie schlimm das wird, sind die Experimente hier **A/A-Tests**: Beide Gruppen haben genau dieselbe
Conversion-Rate, jeder „Gewinner“ ist also ein Fehlalarm.

<Simulation />

<TryThis>

- Führe mit den Standardwerten **200 Experimente** durch und vergleiche „nur am Ende“ mit „jeden Tag“. Wie viele
  falsche Gewinner entstehen jeweils?
- Wechsle zu **jede Woche**. Hilft das? Löst es das Problem? Die Experimente bleiben dieselben – nur deine Art,
  sie anzuschauen, ändert sich.
- Mach den Test **länger** (z. B. 56 Tage) und dann kürzer (7 Tage). Was passiert mit der Rate bei täglichem
  Nachschauen?
- Zähle im p-Wert-Diagramm die Linien, die α irgendwann unterschreiten, am Ende aber darüber liegen. Das sind
  Experimente, die ein ehrlicher Analyst nie zum Gewinner erklären würde.
- Schau auf das untere Diagramm: Wie viele Blicke braucht es, um die Rate falscher Gewinner zu verdoppeln?

</TryThis>

## Warum häufiges Nachschauen schadet

Testest du einmal bei α = 5 %, liegt die Chance auf einen falschen Gewinner bei 5 %. Schaust du **k**-mal nach und
stoppst beim ersten signifikanten Ergebnis, beträgt die Chance auf mindestens einen falschen Gewinner bei
_unabhängigen_ Blicken:

<Formula tex={String.raw`P(\text{falscher Gewinner}) = 1 - (1-\alpha)^k`} />

Bei k = 20 wären das schon 64 %. Die Blicke sind aber nicht unabhängig – die heutigen Daten enthalten die von
gestern –, deshalb ist die tatsächliche Rate niedriger. Wie die Simulation zeigt, steigt sie trotzdem mit jedem
weiteren Blick.

Was hilft: die **Stichprobengröße** vorab festlegen (siehe das Modul zu Stichprobengröße und Power) und nur einmal am
Ende auswerten. Wenn du zwischendurch wirklich schauen musst, nimm Verfahren, die dafür gebaut sind –
_Gruppensequentielle_ Designs mit Alpha-Spending, andere sequentielle Tests oder eine deutlich strengere Schwelle
pro Blick.

**Fazit:** Lege Stichprobengröße und Auswertungszeitpunkt fest, bevor du startest – und halte dich daran.
