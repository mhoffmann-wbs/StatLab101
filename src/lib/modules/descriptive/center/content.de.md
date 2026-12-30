<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

„Das Durchschnittsgehalt“ kann ganz Unterschiedliches bedeuten. Addierst du alle Gehälter und teilst durch die Anzahl
der Personen, erhältst du den Mittelwert. Stellst du alle nach Verdienst in eine Reihe und nimmst die Person in der
Mitte, erhältst du den Median. Das häufigste Gehalt ist der Modus. Bei „braven“ Daten liegen alle nah beieinander,
aber ein einziger Extremwert kann sie auseinanderziehen.

<Simulation />

Die Simulation hat ein zweites Beispiel, die **Schuhgrößen** (oben im Panel umschalten). Ein Geschäft muss entscheiden, welche Größe es am häufigsten einkauft, und jeder Punkt ist ein Kunde. Die Größen bilden zwei Gruppen, daher landet der Mittelwert auf einem Wert, der nicht einmal eine ganze Größe ist und den fast niemand trägt. Der Median liegt dazwischen, und nur der Modus zeigt auf die Größe, die am meisten gekauft wird.

Die Simulation hat ein drittes Beispiel, die **Hauspreise**. Jeder Punkt ist ein Haus, das im letzten Jahr in einer Stadt verkauft wurde. Jeder Preis ist anders, also gibt es keinen Modus, es sei denn, du fasst die Preise in Klassen gleicher Breite zusammen (**Klassenbreite**). Die häufigste Klasse ist dann die modale Klasse, und sie kann wandern, wenn du die Klassenbreite änderst. Ein neues Luxusviertel zeigt, wie der Mittelwert springen kann, obwohl das typische Haus gleich teuer bleibt.

<TryThis>

- Klicke auf **Chef hinzufügen** und vergleiche Mittelwert und Median mit den Ausgangsdaten. Welcher Wert ist
  gesprungen, und um wie viel?
- Klicke auf **Zurücksetzen** und ziehe dann einen Punkt weit nach rechts. Welche der drei Linien folgt ihm, welche
  bewegt sich kaum?
- Schau dir die sortierte Liste an. Bei 15 Beschäftigten ist der Median der 8. Wert. Füge ein Gehalt hinzu, sodass n = 16
  ist: Wie ändert sich der Median, und woraus berechnet er sich jetzt?
- Bilde zwei Gruppen, zum Beispiel fünf niedrige und fünf hohe Gehälter ohne etwas dazwischen. Ist der Mittelwert hier
  ein typisches Gehalt? Und der Median?
- Entferne Gehälter, bis jeder Wert nur einmal vorkommt. Was passiert mit dem Modus? Warum ist der Modus bei
  Kategorien oder Schuhgrößen nützlicher als bei Gehältern in Euro?
- _Schuhgrößen:_ Schau dir den Mittelwert an und wie viele Kunden die nächste ganze Größe tragen. Könnte das Geschäft den Mittelwert einkaufen? Welche Größe sollte es stattdessen einkaufen?
- _Schuhgrößen:_ Ziehe Punkte aus der rechten Gruppe in die linke, bis sich der Modus ändert oder es einen Gleichstand gibt. Wie reagieren Mittelwert und Median, und wie der Modus?
- _Hauspreise:_ Wähle verschiedene **Klassenbreiten** (25, 50 oder 100 Tsd. €). Bleibt die modale Klasse gleich? Was sagt das über den Modus bei stetigen Daten?
- _Hauspreise:_ Klicke auf **Neues Luxusviertel hinzufügen** und vergleiche Mittelwert und Median mit den Ausgangsdaten. Welcher Wert ist gesprungen? Wie würde eine Schlagzeile über den Durchschnittspreis lauten, und wird sie dem typischen Haus gerecht?

</TryThis>

## Drei Arten, „typisch“ zu sagen

Der Mittelwert ist die Summe geteilt durch die Anzahl der Werte. Der Median ist der mittlere Wert der sortierten Daten,
bei geradem n der Durchschnitt der beiden mittleren Werte:

<Formula tex={String.raw`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i, \qquad \tilde{x} = \begin{cases} x_{((n+1)/2)} & n \text{ ungerade} \\ \dfrac{x_{(n/2)} + x_{(n/2+1)}}{2} & n \text{ gerade} \end{cases}`} />

Dabei sind x₍₁₎ ≤ x₍₂₎ ≤ … ≤ x₍ₙ₎ die sortierten Werte. Der Modus ist der Wert, der am häufigsten vorkommt. Es kann
mehrere Modi geben oder keinen, wenn jeder Wert nur einmal auftritt.

Jeder Wert geht mit demselben Gewicht in den Mittelwert ein, deshalb verschiebt ein einzelner riesiger Wert ihn stark.
Der Median hängt nur von der Reihenfolge ab: Wie weit der größte Wert vom Rest entfernt ist, spielt keine Rolle. Der
Modus ignoriert die Größe ganz und zählt nur.

## Fazit

Der Mittelwert reagiert empfindlich auf Extremwerte, der Median ist robust. Bei schiefen Daten wie Einkommen gibst du
besser den Median an, oder beide. Den Modus nimmst du, wenn du den häufigsten Wert suchst, vor allem bei Kategorien und
Zählwerten.
