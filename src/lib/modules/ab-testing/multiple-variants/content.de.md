<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Statt einer neuen Überschrift testest du gleich drei: A (die aktuelle), B und C. Jedes Paar einzeln zu vergleichen
ergäbe viele Tests, also stellst du zuerst die größere Frage: **Spielt die Variante überhaupt eine Rolle?** Der
**Chi-Quadrat-Test** beantwortet sie, indem er die beobachteten Conversions mit den Anzahlen vergleicht, die du
_erwarten_ würdest, wenn alle Varianten gleich gut konvertieren.

Hier legst du die wahren Raten fest. Nur Variante C ist wirklich besser. Führe ein Experiment durch und sieh, wie die
Statistik entsteht, wie sie zu ihrer Nullverteilung passt und warum die Frage, _welche_ Variante abweicht, ein zweiter,
kniffligerer Schritt ist.

<Simulation />

<TryThis>

- Drücke mit den Standardeinstellungen (nur C ist besser) mehrmals **Experiment durchführen**, dazwischen jeweils
  **Neuer Zufallslauf**. Wie oft ist der Gesamttest signifikant? Wie oft ist C gegen A signifikant?
- Stelle alle Raten auf 10 % und drücke **1.000-mal wiederholen**. Der Gesamttest schlägt in etwa 5 % der Durchläufe
  fälschlich an. Wie oft tut das mindestens ein _unkorrigierter_ paarweiser Test? Und mit Bonferroni?
- Wechsle auf **5 Varianten** (alle Raten gleich) und wiederhole erneut. Was passiert mit der unkorrigierten
  Fehlalarm-Rate?
- Wechsle auf **2 Varianten** und vergleiche χ² mit dem z-Wert des A/B-Simulators: χ² = z². Beide Tests liefern
  denselben p-Wert.
- Schau in die Spalte „Beitrag zu χ²“: Welche Variante treibt ein signifikantes χ²? Hat sie immer die höchste Rate?

</TryThis>

## Wie die Statistik entsteht

Für jede Zelle der Tabelle vergleichst du die beobachtete Anzahl O mit der erwarteten Anzahl E unter „alle Varianten
sind gleich“:

<Formula tex={String.raw`E = \frac{\text{Zeilensumme}\cdot\text{Spaltensumme}}{\text{Gesamtsumme}}, \qquad \chi^2 = \sum \frac{(O-E)^2}{E}`} />

Die Summe läuft über alle Zellen, konvertiert und nicht konvertiert, jede Variante trägt also über zwei Zellen bei.
Sind die Varianten tatsächlich gleich, folgt χ² einer Chi-Quadrat-Verteilung mit

<Formula tex={String.raw`\mathrm{df} = (\text{Zeilen}-1)(\text{Spalten}-1) = k-1`} />

Freiheitsgraden bei k Varianten. Der p-Wert ist die Fläche jenseits deines χ². Bei zwei Varianten ist χ² gleich z² des
Zwei-Proportionen-z-Tests.

Führst du anschließend m paarweise Tests je zum Niveau α durch, liegt die Chance auf mindestens einen Fehlalarm bei
etwa 1 − (1 − α)^m. Die **Bonferroni-Korrektur** testet jedes Paar zum Niveau

<Formula tex={String.raw`\alpha_{\text{Paar}} = \frac{\alpha}{m}`} />

und hält die Gesamt-Fehlalarmrate bei höchstens α.

Ein signifikantes χ² sagt, dass die Varianten **nicht alle gleich** sind – nicht, welche die beste ist. Wer viele Paare
testet, braucht eine Korrektur, sonst ist ein „Gewinner“ oft nur Zufall.
