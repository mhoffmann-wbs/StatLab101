<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Der Umsatz pro Nutzer ist eine der häufigsten Kennzahlen in A/B-Tests – aber die Daten sehen ganz anders aus als eine
Glockenkurve. Die meisten Nutzer kaufen nichts, einige geben wenig aus, ein paar sehr viel. Trotzdem funktioniert das
Standardwerkzeug zum Vergleich zweier Mittelwerte, der **t-Test**, meist gut. Der Grund ist der **Zentrale
Grenzwertsatz**: Auch wenn einzelne Werte sehr schief verteilt sind, ist der _Mittelwert_ vieler Werte annähernd
normalverteilt – und der t-Test vergleicht nur Mittelwerte.

Führe unten ein Experiment durch und sieh dir die Bestellwerte der Käufer an. Mit der Wiederholung prüfst du dann, ob
du dem Test trauen kannst.

<Simulation />

<TryThis>

- Schau dir den **Median** des Umsatzes pro Nutzer an. Warum ist er in beiden Gruppen 0 €, und warum taugt er nicht,
  um das Experiment zu beurteilen? Welche Kennzahl nutzt der Test stattdessen?
- Setze die Steigerung auf **0 %** und drücke oft auf **Experiment durchführen**. Wie häufig ist das Ergebnis
  signifikant? Drücke dann **1.000 Experimente wiederholen**, um sauber zu zählen.
- Stelle **n = 50** und **σ = 1,5** ein und wiederhole 1.000 Experimente. Die Falsch-positiv-Rate liegt weit _unter_
  5 %, und das Histogramm folgt der Kurve nicht. Bei nur zwei bis drei Käufern pro Gruppe verhält sich der Test nicht
  wie versprochen – er wird zu vorsichtig und erkennt auch einen echten Effekt kaum. Manche Durchläufe haben sogar
  keinen gültigen Test. Probiere dann **n = 2.000** mit σ = 0,8: Die Rate liegt nahe bei 5 %.
- Zurück zu den Standardwerten mit +10 % Bestellwert: Wie viele Nutzer pro Gruppe brauchst du, bis das Experiment die
  Steigerung in den meisten Durchläufen erkennt? Vergleiche das mit den Conversion-Tests – die Umsatz-Kennzahl rauscht
  viel stärker.

</TryThis>

## Wie der Test funktioniert

Der **Welch-t-Test** teilt die Differenz der Gruppenmittelwerte durch ihren Standardfehler. Er setzt nicht voraus, dass
beide Gruppen gleich stark streuen:

<Formula tex={String.raw`t = \frac{\bar x_B - \bar x_A}{\sqrt{\dfrac{s_A^2}{n_A} + \dfrac{s_B^2}{n_B}}}`} />

Ohne echten Unterschied folgt t näherungsweise einer t-Verteilung mit den Welch-Satterthwaite-Freiheitsgraden:

<Formula tex={String.raw`\mathrm{df} = \frac{\bigl(s_A^2/n_A + s_B^2/n_B\bigr)^2}{\dfrac{(s_A^2/n_A)^2}{n_A-1} + \dfrac{(s_B^2/n_B)^2}{n_B-1}}`} />

Das Konfidenzintervall für die Differenz lautet

<Formula tex={String.raw`(\bar x_B - \bar x_A) \pm t_{1-\alpha/2,\,\mathrm{df}} \cdot \sqrt{\frac{s_A^2}{n_A} + \frac{s_B^2}{n_B}}`} />

Je schiefer die Daten und je weniger Nutzer, desto schlechter ist die Normalnäherung des Mittelwerts – und desto
weniger beschreibt die t-Verteilung, was wirklich passiert.

**Fazit:** Mit genug Nutzern kommt der t-Test gut mit schiefen Umsatzdaten zurecht. Vorsicht bei kleinen Stichproben
und extremen Ausreißern: Dann kann die Falsch-positiv-Rate weit von 5 % abweichen (hier zu niedrig, der Test verliert
auch an Power) – und ein A/A-Check wie oben zeigt es dir.
