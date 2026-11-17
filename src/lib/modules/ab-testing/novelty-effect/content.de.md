<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Der Effekt einer Änderung ist selten konstant. Stammbesucher bemerken etwas Neues und klicken es aus Neugier an: ein
**Neuheitseffekt**. Der Bonus verblasst, wenn der Reiz nachlässt, und übrig bleibt der Effekt, der dich eigentlich
interessiert. Es gibt auch das Gegenteil: Ein verändertes Layout gefällt zuerst nicht, und die Leute brauchen ein paar
Tage, um sich daran zu gewöhnen (**Veränderungsaversion** oder _Lerneffekt_). Stelle den Neuheits-Regler unter null,
um das zu sehen.

Dazu kommt: **Werktage und Wochenenden unterscheiden sich.** Es kommen andere Leute mit anderen Absichten und anderen
Basisraten, und eine Änderung kann an der einen Art Tag wirken und an der anderen nicht. Ein Test, der anderthalb
Wochen abdeckt, gewichtet manche Tage über und verschiebt die Schätzung unbemerkt.

Die Simulation unten lässt einen A/B-Test bis zu sechs Wochen laufen. Die grauen Streifen sind Wochenenden. Du wählst
den Tag, an dem du stoppst, und liest das Ergebnis ab.

<Simulation />

<TryThis>

- Starte mit den Standardwerten (+2 % langfristig, +8 % Neuheit) und stoppe nach **3 Tagen**. Wie weit liegt die
  Schätzung vom langfristigen Zuwachs entfernt, und ist sie „signifikant“? Gehe dann auf **28 Tage**. Verschwindet
  die Überschätzung ganz?
- Setze den Neuheits-Bonus auf **0 %** und den Wochenend-Effekt auf **keiner**. Vergleiche das Stoppen nach **7**,
  **10** und **14 Tagen**. Warum ist Tag 10 schlechter als Tag 7, obwohl mehr Daten vorliegen?
- Mache den Neuheits-Bonus **negativ** (z. B. −8 %). Jetzt lässt ein früher Stopp die Änderung schädlich aussehen.
  Welcher Stopptag zeigt den langfristigen Effekt am besten?
- Setze die Halbwertszeit auf **8 Tage** und schau auf das Tagesdiagramm. Wie viele Wochen dauert es, bis sich die
  Punkte um die gestrichelte Linie einpendeln? Was heißt das für einen 7-Tage-Test?
- Klicke mit den Standardwerten ein paar Mal auf **Neuer Zufallslauf**. Das Rauschen verändert die kumulierte Linie
  von Lauf zu Lauf – verschwindet die frühe Überschätzung dabei jemals?

</TryThis>

## So funktioniert die Simulation

Jeder Tag _d_ = 1…42 hat in A und B gleich viele Besucher: 5.000 an Werktagen und 8.000 am Wochenende, beginnend mit
einem Montag. Die Basis-Conversion-Rate in A beträgt 10 % an Werktagen und 8 % am Wochenende. In B wird die Rate mit
(1 + Zuwachs) multipliziert, wobei der wahre relative Zuwachs an Tag _d_ so aussieht:

<Formula tex={String.raw`\text{Zuwachs}_d = \text{langfristig} \cdot f_d + \text{Neuheit}\cdot e^{-(d-1)/\tau},\qquad \tau = \frac{\text{Halbwertszeit}}{\ln 2}`} />

Dabei ist _f_<sub>d</sub> an Werktagen 1 und am Wochenende der Faktor des „Wochenend-Effekts“ (1, ½ oder 0). Die
täglichen Conversions werden aus Binomialverteilungen gezogen. Die kumulierte Schätzung ist der Zwei-Anteile-Test über
alle bisherigen Tage, und der Zuwachs wird relativ zur Rate in A angezeigt.

## Was du dagegen tun kannst

- **Zeichne den Effekt pro Tag.** Fallen die Punkte, hast du einen Neuheitseffekt. Steigen sie, ist es ein Lerneffekt.
- **Vergleiche neue und wiederkehrende Nutzer.** Die Neuheit trifft vor allem Leute, die die alte Version kannten.
  Neue Besucher zeigen den stabilen Effekt früher.
- **Lass ganze Wochen laufen**, mindestens eine, besser zwei volle Zyklen, und lege die Dauer fest, _bevor_ der Test
  startet (siehe die Module zu Stichprobengröße und Peeking).
- **Sei vorsichtig mit den ersten Tagen.** Schrumpft der Effekt am Ende des Tests noch, verlängere ihn oder werte nur
  den späteren Teil aus. Das ist eine Ermessensentscheidung, sag das also im Bericht.
- Reagieren Werktags- und Wochenendbesucher unterschiedlich, bist du nah an einer Simpson-Paradox-Situation: Die
  Gesamtzahl hängt von der Mischung der Tage ab.

Die Schätzung nach beliebig vielen Tagen ist ein verkehrsgewichteter Durchschnitt der Tageseffekte:

<Formula tex={String.raw`\hat{\Delta} \approx \sum_{d} w_d\,\Delta_d, \qquad w_d = \frac{n_d}{\sum_{d'} n_{d'}}`} />

Tage mit mehr Traffic (hier die Wochenenden) zählen stärker. Endet der Test mitten in einer Woche, passen die Gewichte
nicht mehr zu einer normalen Woche, und die frühen Tage mit großem Neuheitseffekt haben einen großen Anteil am
Ergebnis.

**Fazit:** Ein A/B-Test misst den Effekt während des Tests, nicht für immer. Lass ganze Wochen laufen, behalte den
Tageseffekt im Blick und vertraue einem kurzen Test nicht, nur weil er signifikant ist.
