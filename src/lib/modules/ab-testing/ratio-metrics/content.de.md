<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Du randomisierst **Nutzer**: Jede Person landet in A oder B und bleibt dort. Die Kennzahl, die dich interessiert,
wird aber pro **Sitzung** gezählt: Klickrate = Klicks / Sitzungen. Da liegt es nahe, jede Sitzung als einen
unabhängigen Münzwurf zu behandeln und den üblichen Zwei-Anteile-Test mit n = Anzahl der Sitzungen zu rechnen.

Das ist falsch. Sitzungen desselben Nutzers gehören zusammen: Manche Nutzer klicken ständig, andere nie, manche
kommen zehnmal wieder, andere nur einmal. Ein Nutzer mit vielen Sitzungen und hoher persönlicher Klickrate zieht
die Rate der ganzen Gruppe allein nach oben. Deine echte Stichprobengröße liegt näher an der Zahl der **Nutzer**
als an der Zahl der Sitzungen. Der naive Standardfehler ist daher zu klein, und ein Test ohne echten Unterschied
„gewinnt“ viel zu oft.

Die Simulation unten führt **A/A-Tests** durch. Jeder Nutzer hat eine persönliche Klickrate um 10 % und
mindestens 1 Sitzung (der Durchschnitt wird per Regler eingestellt). Der Regler „Wie unterschiedlich die Nutzer
sind“ steuert, wie stark die persönlichen Raten streuen – ganz links klicken alle mit derselben Wahrscheinlichkeit.

<Simulation />

<TryThis>

- Schiebe „Wie unterschiedlich die Nutzer sind“ ganz auf **alle gleich** und führe 1.000 Experimente durch. Beide
  Auswertungen stimmen nun überein und liegen nahe bei 5 %. Warum spielt die Gruppierung nach Nutzern keine
  Rolle mehr?
- Schiebe den Regler auf **sehr verschieden** und wiederhole es. Wie oft schlägt der naive Test jetzt Fehlalarm?
  Vergleiche die drei Balken im Standardfehler-Diagramm.
- Setze den Durchschnitt auf **1 Sitzung pro Nutzer**. Dann ist jeder Nutzer eine Sitzung, die Sitzungen sind
  unabhängig, und das Problem verschwindet – selbst wenn die Nutzer verschieden sind.
- Gehe zurück zu den Standardwerten und erhöhe den Durchschnitt auf **10 Sitzungen**. Wird der naive Fehler
  besser oder schlechter?
- Erhöhe die **Nutzer pro Gruppe** auf 5.000. Repariert eine größere Stichprobe den naiven Test? (Tipp: Schau auf
  die Rate falscher Alarme, nicht auf den p-Wert.)

</TryThis>

## Warum das passiert: Cluster

Die Sitzungen eines Nutzers verhalten sich wie ein Cluster. Je ähnlicher sich die Sitzungen eines Nutzers sind und
je mehr Sitzungen er hat, desto weniger neue Information bringt jede weitere. In der Umfragestatistik heißt die
Aufblähung der Varianz _Designeffekt_. Bei durchschnittlich m Sitzungen pro Nutzer und einer Korrelation ρ
zwischen zwei Sitzungen desselben Nutzers beträgt er ungefähr

<Formula tex={String.raw`\text{Designeffekt} \approx 1 + (m-1)\,\rho`} />

und der Standardfehler ist um den Faktor seiner Wurzel zu klein. Bei ρ = 0 (alle Nutzer gleich) oder m = 1 (eine
Sitzung pro Nutzer) ist der Effekt 1: kein Problem. Bei ρ = 0,3 und m = 4 liegt er bei etwa 1,9. Der naive
Standardfehler ist dann nur ~73 % des wahren, und die Rate falscher Alarme steigt auf rund 15 %.

Die Regel: **Werte auf der Einheit aus, die du randomisiert hast.** Nutzer wurden den Gruppen zugeteilt, also
sind Nutzer die unabhängigen Beobachtungen.

## Die Delta-Methode

Die Kennzahl ist ein Verhältnis von Summen, wobei y<sub>i</sub> die Klicks und x<sub>i</sub> die Sitzungen von Nutzer i sind:

<Formula tex={String.raw`\hat R = \sum y_i / \sum x_i`} />

Zähler und Nenner sind zufällig und
korreliert (mehr Sitzungen, mehr Klicks). Die Delta-Methode – eine Taylor-Entwicklung erster Ordnung des
Quotienten – liefert die Varianz aus den Summen pro Nutzer:

<Formula
tex={String.raw`\operatorname{Var}(\hat R) \approx \frac{s_y^2 - 2\hat R\, s_{xy} + \hat R^2 s_x^2}{n\,\bar x^2}`}
/>

Dabei sind s<sub>y</sub>², s<sub>x</sub>² und s<sub>xy</sub> die Stichprobenvarianzen und die Kovarianz der Klicks und
Sitzungen pro Nutzer, und n ist die Zahl der **Nutzer**. Für zwei Gruppen addierst du die beiden Varianzen und
teilst die Differenz wie bei jedem z-Test durch die Wurzel der Summe. Ein Bootstrap auf Nutzerebene (ganze Nutzer
ziehen, nie einzelne Sitzungen) liefert fast dasselbe Ergebnis ohne die Algebra.

## Simulationsmodell

Pro Nutzer: Sitzungen = 1 + Poisson(m − 1); persönliche Klickrate ~ Beta mit Mittelwert 10 % und
Konzentration κ = α + β (der Regler bewegt κ von 1.000 hinunter auf 2; ρ = 1/(κ + 1) ist die Korrelation zweier
Sitzungen desselben Nutzers); Klicks ~ Binomial(Sitzungen, persönliche Rate). Gruppe B wird aus exakt derselben
Verteilung gezogen wie Gruppe A.

**Fazit:** Wenn du Nutzer randomisierst, sind Sitzungen keine unabhängigen Beobachtungen. Berechne
Verhältnis-Kennzahlen aus den Summen pro Nutzer mit der Delta-Methode (oder einem Bootstrap auf Nutzerebene), und
deine Rate falscher Alarme in A/A-Tests kehrt zu den versprochenen 5 % zurück.
