<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Dein A/B-Test ist vorbei, und der Bericht zeigt 20 Metriken: Conversion, Umsatz, Klicks, Absprungrate,
Seitenaufrufe und mehr. Eine davon ist „signifikant“, mit p = 0,03. Zeit zu feiern? Noch nicht. Jede Metrik ist ein
neues Los, und bei einem Signifikanzniveau von 5 % gewinnt jedes Los mit 5 % Wahrscheinlichkeit allein durch
Zufall.

Bei 20 Losen liegt die Chance, dass mindestens eines gewinnt, schon bei 64 %. Je mehr Metriken oder Segmente du
prüfst, desto sicherer wird ein falscher Gewinner. Das folgende Experiment testet viele Metriken auf einmal. Die
meisten haben gar keinen Effekt, einige haben einen echten Zuwachs. Schau dir zuerst die Punkte an und schalte dann
eine Korrektur ein.

<Simulation />

<TryThis>

- Setze **Metriken mit echtem Effekt** auf 0, lass die Korrektur auf **Keine** und drücke zehnmal **Neues
  Experiment**. In wie vielen Experimenten siehst du mindestens einen falschen Gewinner? Drücke dann **500
  Experimente durchführen** und vergleiche die FWER in der Tabelle mit der Theoriezeile darunter.
- Schalte die echten Effekte wieder ein (3) und lass **Keine** stehen. Wie viele deiner Gewinner sind echt, wie
  viele falsch? Kannst du sie im Diagramm unterscheiden? (Gefüllte Punkte haben einen echten Effekt, hohle keinen.)
- Setze m = 50 mit 3 echten Effekten und führe den langen Lauf für **Keine** und **Bonferroni** durch. Was macht
  Bonferroni mit den falschen Gewinnern, und was mit der Power? Senke nun die Besucher auf 1.000 und probiere es
  noch einmal.
- Vergleiche **Bonferroni** und **Holm** im langen Lauf. Beide halten die falschen Gewinner im Zaum – gibt es einen
  Unterschied bei der Power? Warum ist Holm nie schlechter?
- Wechsle zu **Benjamini–Hochberg**. Schau auf die Spalten FWER und FDR: Welche hält das Verfahren klein, und welche
  darf höher sein als bei Bonferroni? Schau auf die Linie: Kann ein Gewinner darüber liegen?
- Sieh dir das p-Wert-Histogramm des langen Laufs an. Warum sind die Balken für „kein Effekt“ flach? Setze die
  echten Effekte auf 0 und dann auf 10: Wo entsteht der Berg?

</TryThis>

## Den Schaden begrenzen

Bei m unabhängigen Tests wahrer Nullhypothesen, jeder zum Niveau α, beträgt die Chance auf mindestens einen falsch
positiven Befund

<Formula tex={String.raw`P(\text{mindestens ein falscher Gewinner}) = 1 - (1-\alpha)^m`} />

Für α = 0,05 sind das 23 % bei m = 5 und 64 % bei m = 20. Das [Peeking](../peeking/) ist ein naher Verwandter:
Jedes Nachschauen ist eine weitere Chance auf einen falschen Gewinner. Die Blicke auf einen laufenden Test hängen
allerdings stark zusammen, deshalb wächst die Rate dort langsamer als nach dieser Formel. Dasselbe Problem steckt
hinter der Korrektur im Modul zu [mehreren Varianten](../multiple-variants/). Üblich sind zwei Ziele:

**Family-wise Error Rate (FWER):** die Chance auf _mindestens einen_ falschen Gewinner. **Bonferroni** testet jede
Metrik zum Niveau α/m, der angepasste p-Wert ist also p·m. **Holm** sortiert die p-Werte, vergleicht den kleinsten
mit α/m, den nächsten mit α/(m − 1) und so weiter und hört beim ersten Fehlschlag auf:

<Formula tex={String.raw`p_{(k)} \le \frac{\alpha}{m-k+1}`} />

Holm hält die FWER genauso ein wie Bonferroni, findet aber mindestens so viele echte Effekte.

**False Discovery Rate (FDR):** der _erwartete Anteil_ falscher Gewinner unter allen Gewinnern.
**Benjamini–Hochberg** sortiert die p-Werte und sucht das größte k mit

<Formula tex={String.raw`p_{(k)} \le \frac{k}{m}\,\alpha`} />

Die k kleinsten p-Werte sind die Gewinner. Das erlaubt einige falsche Gewinner, solange sie nur einen kleinen
Anteil aller Gewinner ausmachen, und behält dafür bei großem m deutlich mehr Power.

Was tust du in der Praxis? Lege **eine Hauptmetrik** fest, bevor der Test startet, und beurteile den Test daran mit
dem üblichen α. Behandle alle anderen Metriken und Segmente als explorativ: Schau sie dir an, aber nimm ein einzelnes
„signifikantes“ Ergebnis als Hinweis für den nächsten Test, oder korrigiere für die ganze Familie. Nimm Holm oder
Bonferroni, wenn ein falscher Gewinner teuer ist, und Benjamini–Hochberg, wenn du viele Kandidaten durchsiebst und
mit einem kleinen Anteil falscher Spuren leben kannst.

**Fazit:** Je mehr Metriken du prüfst, desto wahrscheinlicher leuchtet eine zufällig auf. Benenne deine Hauptmetrik
im Voraus und korrigiere den Rest – Bonferroni und Holm begrenzen jeden falschen Gewinner, Benjamini–Hochberg
begrenzt deren Anteil und verliert weniger Power.
