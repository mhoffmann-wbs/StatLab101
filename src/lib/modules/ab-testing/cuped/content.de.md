<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Nimm eine Kennzahl wie die Minuten, die ein Nutzer pro Woche schaut. Ein Großteil ihrer Streuung hat nichts mit deinem
Experiment zu tun: Wer viel schaut, hat auch vor dem Test viel geschaut, wer wenig schaut, auch vorher wenig. Diese
Streuung ist beim Vergleich der Gruppen **Rauschen** und macht das Konfidenzintervall breit.

Oft weißt du aber etwas über jeden Nutzer aus der Zeit _vor_ dem Experiment. Wenn du dieselbe Kennzahl in den Wochen
vor dem Test gemessen hast, kannst du einen großen Teil des Werts jedes Nutzers vorhersagen und abziehen. Das heißt
**CUPED** (Controlled-experiment Using Pre-Experiment Data). Der Wert jedes Nutzers wird zu „Minuten während des
Tests, bereinigt um das, was er üblicherweise schaut“. Verglichen werden die Gruppen weiterhin über ihre Mittelwerte,
aber das übrig gebliebene Rauschen ist kleiner.

Jeder Punkt unten ist ein Nutzer: Minuten vor dem Test auf der x-Achse, Minuten während des Tests auf der y-Achse. Die
Gerade ist der gemeinsame Trend. Schalte das Diagramm auf die angepassten Werte um, um zu sehen, wie die Punktwolke
flacher wird, und vergleiche dann die beiden Auswertungen.

<Simulation />

<TryThis>

- Drücke bei den Standardwerten mehrmals auf **Neuer Zufallslauf**. Das CUPED-Intervall ist immer schmaler als das rohe,
  und die Schätzung liegt meist näher am wahren Effekt. Wie oft wird nur CUPED signifikant?
- Stelle **ρ = 0** ein. Die Anpassung findet nichts mehr zum Abziehen: θ liegt nahe 0, und die beiden Intervalle sind
  fast gleich. Schiebe ρ dann auf **0,9** und beobachte die Varianzreduktion und die Zahl der nötigen Nutzer.
- Drücke bei den Standardwerten auf **200 Experimente wiederholen**. Beide Histogramme sind um den wahren Effekt
  zentriert (keine Auswertung ist verzerrt), das CUPED-Histogramm ist aber schmaler. Vergleiche den Anteil signifikanter
  Ergebnisse: Das ist der Power-Gewinn.
- Setze den wahren Effekt auf **0** und wiederhole 200 Experimente. Bei _beiden_ Auswertungen sind etwa 5 % der
  Ergebnisse signifikant – CUPED erzeugt nicht mehr falsch positive Ergebnisse, es entfernt nur Rauschen.
- Sieh dir die Anzeige für 80 % Power an. Wie viele Nutzer brauchst du bei ρ = 0,7 weniger? Vergleiche mit 1 − ρ².

</TryThis>

## Warum es funktioniert

CUPED zieht den Teil der Kennzahl ab, den der Wert aus der Vorperiode vorhersagt. Mit dem Wert x vor dem Experiment und
der Kennzahl y während des Tests gilt:

<Formula tex={String.raw`y^{\text{cuped}}_i = y_i - \theta\,(x_i - \bar x), \qquad \theta = \frac{\operatorname{Cov}(x, y)}{\operatorname{Var}(x)}`} />

Dieses θ ist genau die Steigung der Regressionsgeraden im Diagramm. Es wird einmal aus den gemeinsamen Daten beider
Gruppen berechnet, damit beide Gruppen gleich angepasst werden. Wegen der Randomisierung ist der mittlere Wert der
Vorperiode in beiden Gruppen bis auf Zufall gleich; das Abziehen von θ·(x − x̄) verschiebt die Differenz der
Mittelwerte also nicht. Es entfernt nur Rauschen, das nichts mit der Behandlung zu tun hat. Bei einer Korrelation ρ
zwischen vorher und währenddessen schrumpft die Varianz der Gruppenmittelwerte auf

<Formula tex={String.raw`\operatorname{Var}\bigl(\bar Y_{\text{cuped}}\bigr) = \operatorname{Var}\bigl(\bar Y\bigr)\,(1 - \rho^2)`} />

Der Standardfehler sinkt also um den Faktor √(1 − ρ²), und du brauchst für dieselbe Power nur (1 − ρ²)-mal so viele
Nutzer. Bei ρ = 0,7 ist das etwa die Hälfte, bei ρ = 0,9 nur ein Fünftel.

## Worauf du achten musst

- **Die Kovariate darf nicht von der Behandlung beeinflusst sein.** Daten aus der Zeit vor dem Experiment sind sicher.
  Wird x _während_ des Tests gemessen und B verändert es, ziehst du einen Teil des echten Effekts mit ab und verzerrst
  das Ergebnis.
- **Nur eine korrelierte Kovariate hilft.** Bei ρ nahe 0 gewinnst du nichts (verlierst aber auch fast nichts).
  Kennzahlen, die pro Nutzer stabil sind, etwa Nutzungszeit oder Ausgaben pro Nutzer, eignen sich am besten.
- **Neue Nutzer haben keine Historie.** Üblich ist, ihnen x = den Mittelwert von x zu geben, sodass ihr Wert durch die
  Anpassung unverändert bleibt.
- **Es ist eine Regressionsanpassung.** CUPED liefert dieselbe Schätzung wie eine lineare Regression von y auf den
  Gruppenindikator und den Wert der Vorperiode (ANCOVA). Mehrere Kovariaten funktionieren genauso.

**Fazit:** Wenn du eine Messung aus der Zeit vor dem Experiment hast, die mit deiner Kennzahl korreliert, ziehe ihren
vorhersagbaren Teil ab. Die Schätzung bleibt unverzerrt, das Intervall schrumpft um √(1 − ρ²), und du erreichst
dieselbe Power mit (1 − ρ²)-mal so vielen Nutzern – oder erkennst mit den vorhandenen Nutzern kleinere Effekte.
