<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein p-Wert beantwortet eine einzige Frage: Könnte dieser Unterschied Zufall sein? Er sagt nicht, ob der Unterschied groß
oder klein ist. Mit genug Daten wird sogar ein winziger, belangloser Unterschied „hochsignifikant“, und mit zu wenigen
Daten kann ein großer durchrutschen.

Wie groß ein Unterschied ist, beschreibt eine **Effektstärke**. Die gängigste für zwei Gruppen ist **Cohens d**: der
Unterschied der Mittelwerte, gemessen in Standardabweichungen. Weil d keine Einheit hat, lässt es sich über Experimente
hinweg vergleichen. Bei zwei Glockenkurven mit gleicher Streuung lässt sich d außerdem in Alltagszahlen übersetzen:
wie stark sich die Kurven überlappen und wie oft ein zufälliger Nutzer von B einen zufälligen Nutzer von A übertrifft.

Unten werden Version A einer App und eine neue Version B nach den Minuten verglichen, die Nutzer pro Tag in der App
verbringen. Zieh den Punkt von B oder nutze den Regler für den wahren Effekt, ziehe dann Stichproben und beobachte, wie
der p-Wert auf n reagiert, während der Effekt derselbe bleibt.

<Simulation />

<TryThis>

- Stelle den wahren Effekt d auf 0,2, dann 0,5, dann 0,8 (zieh den Punkt von B oder nutze den Regler). Lies die
  Überlappung und die Wahrscheinlichkeit ab, dass ein zufälliges B ein zufälliges A schlägt. Würdest du 0,2 im Bild
  als „sichtbar“ bezeichnen?
- Stelle d auf 0,05 und n auf 20.000 und klicke ein paar Mal auf **Stichproben ziehen**. Der p-Wert liegt meist weit
  unter 0,001, das Ergebnis ist also „hochsignifikant“. Wie stark überlappen sich die Kurven trotzdem?
- Stelle d auf 0,8 und n auf 10 und ziehe mehrmals. Wie oft liegt der p-Wert über 0,05, obwohl der Effekt groß ist?
  Vergleiche das beobachtete d mit dem wahren.
- Wie viele Minuten pro Tag entsprechen d = 0,2 bei einer Standardabweichung von 20 Minuten? Würde das ein
  Produktteam interessieren?
- Wähle d = 0,3 und sieh dir die Tabelle **Gleicher Effekt, anderes n** an. Welche Spalte bleibt ungefähr gleich,
  welche bricht ein? Klicke auf **Stichproben ziehen**, um zu sehen, wie stark jede Zeile schwankt.
- Setze d auf 0 und ziehe Stichproben mit n = 20.000. Taucht jemals ein signifikanter p-Wert auf? Wie oft würdest du
  das erwarten?

</TryThis>

## Cohens d und seine Bedeutung

Cohens d ist der Unterschied der beiden Gruppenmittelwerte (B − A), geteilt durch die gepoolte Standardabweichung:

<Formula tex={String.raw`d = \frac{\bar x_B - \bar x_A}{s_p}, \qquad s_p = \sqrt{\frac{(n_A-1)\,s_A^2 + (n_B-1)\,s_B^2}{n_A + n_B - 2}}`} />

Sind beide Gruppen normalverteilt mit gleicher Standardabweichung und liegen die wahren Mittelwerte d
Standardabweichungen auseinander, ergeben sich drei anschauliche Zahlen. Φ ist die Verteilungsfunktion der
Standardnormalverteilung:

<Formula tex={String.raw`\text{Überlappung} = 2\,\Phi\!\left(-\tfrac{|d|}{2}\right), \qquad P(B > A) = \Phi\!\left(\tfrac{d}{\sqrt 2}\right), \qquad U_3 = \Phi(d)`} />

Die Überlappung ist die Fläche, die beide Kurven gemeinsam haben, P(B &gt; A) die Wahrscheinlichkeit, dass ein zufällig
gewähltes B ein zufällig gewähltes A übertrifft, und U3 der Anteil von B über dem Mittelwert von A. Diese Formeln
setzen Normalverteilungen mit gleicher Standardabweichung voraus; bei schiefen Daten sind sie nur ein grober
Anhaltspunkt. Cohens Marken 0,2 (klein), 0,5 (mittel) und 0,8 (groß) sind Konventionen aus der Psychologie, keine
Naturgesetze. Ein d von 0,05 kann für ein Produkt mit Millionen Nutzern viel wert sein, und ein d von 0,8 kann für
deine eigentliche Frage belanglos sein.

Gib die Effektstärke deshalb mit einem Konfidenzintervall neben dem p-Wert an. Das Intervall zeigt, welche Effekte zu
deinen Daten passen. Und lege vorher fest, welche Effektgröße zählen würde: Diese Zahl ist die Eingabe der
[Stichprobenplanung](../../ab-testing/sample-size/).

**Fazit:** „Signifikant“ heißt „vom Zufall unterscheidbar“, nicht „groß“. Frag immer, wie groß der Effekt ist, miss ihn
mit einer Effektstärke und einem Konfidenzintervall und beurteile ihn am kleinsten Unterschied, der für dich zählt.
