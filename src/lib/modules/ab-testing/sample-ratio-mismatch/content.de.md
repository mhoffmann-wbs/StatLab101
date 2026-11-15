<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Du hast eine 50/50-Aufteilung geplant, aber die Zahlen lauten 50.700 Besucher in A und 49.300 in B. Ein kleiner
Unterschied, und der Zufall teilt Besucher nie perfekt auf. Aber ist er wirklich _so_ klein? Bei einer korrekten
Aufteilung ist die Anzahl in A binomialverteilt, also kannst du die Abweichung mit einem
**Chi-Quadrat-Anpassungstest** prüfen, dem Verwandten des Tests aus dem Modul zu
[mehreren Varianten](../multiple-variants/).

Bei vielen Besuchern ist selbst eine kleine Schieflage eindeutig kein Zufall. Ein solches **Sample Ratio Mismatch
(SRM)**, also ein Missverhältnis in der Gruppengröße, bedeutet meist, dass etwas kaputt ist. Etwa lädt die Seite von
Variante B langsamer und manche Besucher springen ab, bevor sie gezählt werden, oder eine Weiterleitung verliert
Nutzer. Die fehlenden Besucher sind keine Zufallsauswahl, also wird der Vergleich der Conversion-Raten verzerrt,
auch wenn niemand die Daten nachträglich angefasst hat.

Die Simulation unten hat gar keinen echten Effekt: Beide Varianten konvertieren mit 10 %. Lass B einige Besucher
verlieren und beobachte den SRM-Check und den Conversion-Vergleich. Weil der Check bei jedem Test läuft, nehmen
Teams oft eine strenge Schwelle wie p &lt; 0,001.

<Simulation />

<TryThis>

- Stelle **B verliert Besucher** auf 0 % und die Besucher auf 1.000. Drücke zehnmal **Neuer Lauf**: Wie weit
  weichen die Zahlen zufällig von 50/50 ab? Probiere dann 1.000.000 Besucher. Wächst der absolute Abstand oder
  schrumpft er, und wie ist es mit dem Anteil?
- Lass den Verlust bei 3 % mit 100.000 Besuchern und drücke ein paarmal **Neuer Lauf**. Wird das SRM erkannt? Schau
  auf den Anteil in A: Er liegt nur etwa 0,75 Punkte neben 50 %. Probiere dann 1 %: Wie oft wird es jetzt erkannt?
- Senke die Besucher auf 10.000 bei weiter 3 % Verlust. Erkennt der Check es noch, und wie oft? Finde es mit
  **1.000 Tests durchführen** heraus.
- Vergleiche bei 3 % Verlust und 100.000 Besuchern **ungeduldige Besucher** und **zufällige Besucher**. Was passiert
  mit der Conversion-Rate von B, und wer gewinnt den Conversion-Vergleich? Welche Art von Verlust ist gefährlicher,
  obwohl beide den SRM-Alarm auslösen?
- Führe 1.000 Tests mit 0 % Verlust und dann mit 3 % ungeduldigem Verlust durch. Vergleiche den Anteil der
  SRM-Markierungen und der falschen Gewinner. Bei 0 % Verlust werden etwa 0,1 % der Tests markiert und etwa 2,5 %
  zeigen B als Gewinner.
- Wechsle auf die Aufteilung **90 / 10** mit 0 % Verlust: Bestehen die Zahlen den Check noch? Füge dann 5 % Verlust
  hinzu. Wie empfindlich ist der Check jetzt?

</TryThis>

## So funktioniert der Check

Bei korrekter Aufteilung sind die erwarteten Anzahlen die Gesamtzahl mal der geplante Anteil. Die
Chi-Quadrat-Statistik summiert, wie weit jede beobachtete Anzahl von der erwarteten entfernt ist, relativ zur
erwarteten Anzahl:

<Formula tex={String.raw`E_A = n\cdot s_A,\quad E_B = n\cdot s_B,\qquad \chi^2 = \sum \frac{(O-E)^2}{E}`} />

Bei zwei Gruppen hat sie df = Gruppen − 1 = 1 Freiheitsgrad. Ein großes χ² ergibt einen winzigen p-Wert: Die
beobachtete Aufteilung käme bei der geplanten fast nie vor. In deinem Beispiel 50.700 zu 49.300 ist χ² = 9,8 mit
p = 0,0017, also knapp an der Grenze. Dieselben Anteile mit zehnmal so vielen Besuchern wären für den Zufall
aussichtslos.

Was solltest du in der Praxis tun?

- **Prüfe zuerst das SRM**, bevor du irgendeinen Effekt liest. Ist die Aufteilung kaputt, kannst du dem
  Conversion-Vergleich nicht trauen.
- **Wenn er anschlägt, such den Bug.** Schau auf Weiterleitungen, Ladezeiten, Bot-Filter sowie Browser oder Geräte,
  die in einer Variante wegfallen. Behebe es und starte den Test neu. Versuche nicht, die Zahlen nachträglich zu
  korrigieren.
- **Nimm eine strenge Schwelle** wie p &lt; 0,001. Du führst den Check bei jedem Test durch, bei 0,05 würde also
  jeder zwanzigste gesunde Test falschen Alarm schlagen. Ein echtes SRM liefert dagegen meist einen p-Wert weit
  unter 0,001.

**Fazit:** Ein Sample Ratio Mismatch heißt, dass deine Gruppen nicht mehr vergleichbar sind. Prüfe die Aufteilung
mit einem Chi-Quadrat-Anpassungstest, bevor du einem Ergebnis traust, und behebe bei einem Alarm den Fehler, statt
den Effekt zu lesen.
