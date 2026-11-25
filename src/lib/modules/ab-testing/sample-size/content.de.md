<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein zu kleiner Test übersieht wahrscheinlich eine echte Verbesserung, ein zu großer verschwendet wochenlang Traffic.
Der Ausweg: Lege die Stichprobengröße **vor** dem Start fest. Sie hängt von der Basisrate ab, vom kleinsten Effekt,
der dir noch wichtig ist (dem **minimal nachweisbaren Effekt**, MDE), vom Signifikanzniveau α und von der **Power** –
der Wahrscheinlichkeit, dass der Test den Effekt findet, wenn es ihn wirklich gibt.

Stelle unten deine Zahlen ein. Das erste Diagramm zeigt, wie die Power mit der Stichprobe wächst, das zweite, was ein
Test dieser Größe erkennen kann – und was nicht.

<Simulation />

<TryThis>

- Halbiere den MDE von **10 %** auf **5 %** (relativ). Um welchen Faktor wächst die Stichprobe? Passt das zum Faktor 4
  aus der Formel weiter unten?
- Vergleiche eine Basisrate von **2 %** mit einer von **20 %** bei gleichem relativem MDE von 10 %. Welche braucht mehr
  Nutzer, und warum?
- Erhöhe die Power von **80 %** auf **95 %**. Wie viel zusätzlichen Traffic kostet dich die höhere Sicherheit?
- Drücke **Per Simulation prüfen**. Liegt der Anteil signifikanter Experimente nahe an der berechneten Power? Starte ein
  paar **neue Zufallsläufe** und sieh, wie stark das Ergebnis schwankt.
- Schau auf das zweite Diagramm: Wie groß ist die Power, wenn der wahre Effekt nur halb so groß ist wie dein MDE?

</TryThis>

## Wie die Stichprobengröße berechnet wird

Für den z-Test für zwei Anteile mit gleich vielen Nutzern **n** pro Gruppe liefert die Normalapproximation:

<Formula tex={String.raw`n = \frac{\left(z_{1-\alpha/2}\,\sqrt{2\,\bar p\,(1-\bar p)} + z_{1-\beta}\,\sqrt{p_1(1-p_1) + p_2(1-p_2)}\right)^2}{(p_2 - p_1)^2}, \qquad \bar p = \frac{p_1 + p_2}{2}`} />

Dabei ist p₁ die Basisrate, p₂ = p₁ + MDE die Rate, die du nachweisen willst, α das Signifikanzniveau und
**Power = 1 − β**. Die z-Werte sind Quantile der Standardnormalverteilung; bei einem einseitigen Test wird aus
z₁₋α/₂ der Wert z₁₋α. Die Simulation nutzt dasselbe Modell, beide Zahlen sollten also bis auf Zufall übereinstimmen.

Die Differenz p₂ − p₁ steht **quadriert** im Nenner. Das ist die ganze Geschichte dieses Moduls.

### Warum Online-Rechner verschiedene Zahlen liefern

Rechner für die Stichprobengröße nutzen alle diese Idee, unterscheiden sich aber im Detail – deshalb liefern sie für
dieselben Eingaben leicht verschiedene Zahlen. Der häufigste Unterschied: welche Rate in die Varianz unter H₀ eingeht.
Die Formel oben nutzt die gepoolte Rate p̄, passend zum z-Test, den du am Ende rechnest. Manche Rechner (etwa der von
Evan Miller) nutzen nur die Basisrate p₁. Soll die Variante besser konvertieren und liegen die Raten unter 50 %, hat p₁
die kleinere Varianz – diese Rechner verlangen also weniger Nutzer. Stelle **Varianz unter H0 aus** auf _nur der
Basisrate_, um zu vergleichen.

<TryThis>

- Setze die Basisrate auf **2 %** und den MDE auf **20 %** (relativ) und schalte die Varianz unter H0 zwischen
  _gepoolter Rate_ und _nur der Basisrate_ hin und her. Wie viele Nutzer pro Gruppe spart die Abkürzung?
- Drücke mit _nur der Basisrate_ auf **Per Simulation prüfen**. Die Simulation rechnet den gepoolten z-Test, den du am
  Ende nutzen würdest. Erreicht er noch 80 % Power?

</TryThis>

## Mehr als zwei Versionen

Bei einem A/B/C-Test landet jeder Besucher weiterhin in genau einer Gruppe, jede Gruppe bekommt also nur ein Drittel
des Traffics. Wenn sich sonst nichts änderte, blieben die Nutzer pro Gruppe gleich und nur die Dauer würde wachsen – um
den Faktor k/2 bei k Gruppen. Aber jede Variante wird mit A verglichen, du machst also k − 1 Tests. Nutzt jeder davon α,
steigt die Chance auf mindestens einen Fehlalarm deutlich über α (siehe [mehrfaches Testen](../multiple-testing/)). Die
**Bonferroni-Korrektur** testet jeden Vergleich stattdessen bei α/(k − 1) – und ein strengeres α braucht **auch mehr
Nutzer pro Gruppe**. Mehr Versionen kosten also doppelt: Der Traffic wird aufgeteilt, und jede Gruppe muss wachsen.

<TryThis>

- Stelle die **Anzahl Versionen** auf **3** (A/B/C). Um welchen Faktor wächst die Dauer? Wie viel davon kommt vom Aufteilen des
  Traffics, wie viel von der Korrektur?
- Geh hoch bis **5** Versionen mit Bonferroni. Stelle dann die Korrektur auf _keine_: Wie viel schneller ist der Test, und
  wie hoch steigt die Chance auf einen Fehlalarm?

</TryThis>

## Eine andere Kennzahl: Umsatz pro Nutzer

Nicht jeder Test zählt Conversions. Vergleichst du den **Umsatz pro Nutzer**, ist die Kennzahl stetig, und du brauchst
statt einer Basisrate die Standardabweichung σ des Umsatzes. Umsatz ist schief verteilt – die meisten Nutzer kaufen
nichts, wenige kaufen viel – deshalb ist σ oft größer als der Mittelwert. Stelle das **Beispiel** oben auf _Umsatz pro
Nutzer_ und sieh, wie viele Nutzer dieses Rauschen kostet. Extreme Bestellungen zu kappen (Winsorizing) senkt σ und
verkleinert den Test.

<TryThis>

- Senke im Umsatz-Beispiel die Standardabweichung von **20 €** auf **10 €**. Um welchen Faktor schrumpft die Stichprobe?
- Lass σ bei 20 € und verlange einen MDE von **2,5 %** statt **5 %** (relativ). Was passiert mit n, und wie lange liefe
  der Test bei 5.000 Besuchern pro Tag?

</TryThis>

Für zwei Mittelwerte mit gleich vielen Nutzern **n** pro Gruppe und gemeinsamer Standardabweichung σ gilt:

<Formula tex={String.raw`n = \frac{2\,(z_{1-\alpha/2} + z_{1-\beta})^2\,\sigma^2}{\delta^2}`} />

Dabei ist δ die Differenz der Mittelwerte, die du nachweisen willst. Die Stichprobe wächst mit (σ/δ)²: Eine
rauschigere Kennzahl oder ein kleinerer Effekt werden beide schnell teuer.

## Fazit

Die nötige Stichprobe wächst mit 1/MDE²: Den halben Effekt nachzuweisen kostet den vierfachen Traffic. Leg deshalb vorab einen realistischen MDE fest, berechne die Stichprobengröße und lass den Test bis dahin laufen – wer
früher abbricht, sobald der p-Wert gut aussieht, holt sich das Problem aus dem Simulator zurück. Jede zusätzliche
Version kostet mehr als ihren Anteil am Traffic – teste also nur die Varianten, an die du wirklich glaubst.
