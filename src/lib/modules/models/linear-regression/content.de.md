<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Geht mehr Werbung mit mehr Umsatz einher? Jeder Punkt ist eine Woche: wie viel für Werbung ausgegeben und wie viel
verkauft wurde. Die **lineare Regression** legt die Gerade durch diese Wolke, die sie am besten beschreibt. „Am
besten“ ist genau definiert: die Gerade, bei der die Summe der quadrierten senkrechten Abweichungen, der
_Residuen_, so klein wie möglich ist.

Zieh an den Reglern, um eine eigene Gerade zu zeichnen, und vergleiche ihren quadrierten Fehler mit dem der
Kleinste-Quadrate-Geraden. Die Punkte kannst du auch verschieben.

<Simulation />

Die Simulation hat ein zweites Beispiel, **Hauspreise** (oben im Panel umschalten). Preise wachsen nicht um einen festen Betrag
pro m², sondern um einen festen Prozentsatz. Deshalb krümmt sich die Wolke nach oben und fächert bei großen Häusern auf,
und eine Gerade passt schlecht. Schalte die Skala auf **log(Preis)**: Der Zusammenhang wird zur Geraden mit gleichmäßiger
Streuung, und die Steigung lässt sich als Prozentsatz lesen.

<TryThis>

- Stell deine Gerade mit den Reglern so ein, dass sie der Wolke möglichst gut folgt, und lies dann die **SSE**
  beider Geraden ab. Kommst du unter den Wert der Kleinste-Quadrate-Geraden? Klick auf **Auf beste Anpassung
  setzen** und sieh, wie wenig noch zu holen ist.
- Zeig die Residuen der besten Anpassung. Zieh einen Punkt weit nach rechts, auf Ausgaben von 20 Tsd. €, einmal
  weit über und einmal weit unter die Gerade. Wie stark ändern sich Steigung und R²? Mach dasselbe mit einem Punkt
  aus der Mitte des x-Bereichs.
- Entferne Punkte (Doppelklick), bis nur noch **2** übrig sind. R² ist genau 1 – warum ist das nicht
  beeindruckend?
- Zieh die Punkte in ein waagerechtes Band. Was passiert mit der Steigung und mit R²?
- Drück ein paar Mal auf **Neuer Zufallslauf**. Der wahre Zusammenhang bleibt gleich – wie stark schwanken
  Steigung und Achsenabschnitt trotzdem?

- _Hauspreise:_ Vergleiche den Residuenplot auf der Skala **Preis** und **log(Preis)**. Wo wächst die Streuung auf der Rohskala, und was wird aus dem Verhältnis groß zu klein nach der Log-Transformation?
- _Hauspreise:_ Lies auf der Log-Skala die Steigung und den Prozentsatz pro m² ab. Wie teuer ist ein um 100 m² größeres Haus im Verhältnis zu einem sonst ähnlichen, und warum ist das nicht einfach das 100-Fache des Prozentsatzes?

</TryThis>

## Die Kleinste-Quadrate-Gerade

Die Gerade lautet ŷ = b₀ + b₁x. Das Residuum eines Punkts ist der senkrechte Abstand yᵢ − ŷᵢ zwischen Punkt und
Gerade. Das Quadrieren macht alle Abweichungen positiv und bestraft große stärker. Die Methode der kleinsten
Quadrate wählt b₀ und b₁ so, dass die Summe der Quadrate, die SSE, minimal wird, und dafür gibt es eine
geschlossene Lösung:

<Formula tex={String.raw`b_1 = \frac{\operatorname{cov}(x, y)}{s_x^2} = r \cdot \frac{s_y}{s_x}, \qquad b_0 = \bar y - b_1 \bar x`} />

<Formula tex={String.raw`\text{SSE} = \sum_{i=1}^{n} (y_i - \hat y_i)^2, \qquad R^2 = 1 - \frac{\text{SSE}}{\text{SST}} = r^2, \qquad \text{SST} = \sum_{i=1}^{n} (y_i - \bar y)^2`} />

Die Steigung b₁ ist die Veränderung des vorhergesagten Umsatzes pro 1 Tsd. € mehr Werbung. Der Achsenabschnitt b₀
ist die Vorhersage bei Ausgaben von 0 und kann weit außerhalb der Daten liegen. Die Gerade läuft immer durch den
Mittelwertpunkt (x̄, ȳ). R² vergleicht die SSE mit der SST, den quadrierten Abweichungen, die du hättest, wenn du für
jede Woche ȳ vorhersagst. Es ist also der Anteil der Varianz von y, den die Gerade erfasst. In der einfachen
Regression ist er gleich r². Punkte weit von x̄ haben einen hohen Hebel (Leverage) und können die Gerade kippen, weil
die Steigung von cov(x, y) abhängt.

Ein Modell mit logarithmiertem Ergebnis multipliziert statt zu addieren. Steigt ln(Preis) um b₁ pro m², wird der Preis pro m² mit e^b₁ multipliziert, also für kleines b₁ ein Plus von etwa b₁ · 100 %:

<Formula tex={String.raw`\ln(\text{Preis}) = b_0 + b_1 \cdot \text{Fläche} \quad\Rightarrow\quad \text{Preis} = e^{b_0} \cdot \left(e^{b_1}\right)^{\text{Fläche}}, \qquad \text{pro zusätzlichem m}^2\text{: } (e^{b_1} - 1) \cdot 100\,\%`} />

**Fazit:** Die Kleinste-Quadrate-Gerade ist die eine Gerade mit der kleinsten Summe der quadrierten Residuen. Ihre
Steigung beschreibt einen Zusammenhang, R² sagt, wie viel der Schwankung sie erfasst, und ein einzelner Punkt weit
außen in x kann die ganze Gerade zu sich ziehen.
