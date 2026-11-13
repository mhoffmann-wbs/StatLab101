<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ist eine Kovarianz von 233 groß? Das lässt sich nicht sagen: Sie wird in °C · Kugeln gemessen und hängt davon ab,
ob du die Temperatur in Celsius oder Fahrenheit und den Verkauf in Kugeln oder Euro angibst. Die **Korrelation r**
ist die Kovarianz ohne Einheiten, deshalb liegt sie immer zwischen −1 und +1.

Ändere unten die Einheiten. Die Punktwolke bewegt sich dabei nie, nur die Achsenbeschriftungen und die Zahlen.

<Simulation />

<TryThis>

- Stelle die Temperatur von **°C** auf **°F**. Um welchen Faktor ändert sich die Kovarianz, und was passiert mit r?
- Stelle den Verkauf von **Kugeln** auf **€ Umsatz** (2,50 € pro Kugel) und dann auf **Tausend €**. Vergleiche die
  Kovarianz mit der Tabelle: Um welche Faktoren ändert sie sich?
- Aktiviere **Beide standardisieren**. Welche Einheiten haben die Achsen jetzt, und wie verhält sich cov(z_x, z_y)
  zu r?
- Wechsle bei aktivierter Standardisierung die Einheiten. Ändert sich überhaupt etwas?
- Drücke ein paarmal auf **Neuer Zufallslauf**. Welche der beiden Zahlen schwankt von Lauf zu Lauf, und welche
  bleibt zwischen verschiedenen Einheiten vergleichbar?

</TryThis>

## Kovarianz, Einheiten und Standardisieren

Die Stichproben-Kovarianz mittelt die Produkte der Abweichungen von den Mittelwerten (mit n − 1 im Nenner):

<Formula tex={String.raw`\operatorname{cov}(x, y) = \frac{\sum_{i=1}^{n} (x_i - \bar x)(y_i - \bar y)}{n - 1}`} />

Ihre Einheit ist die Einheit von x mal die Einheit von y. Skalieren und Verschieben der Variablen ändert sie auf
berechenbare Weise: Verschiebungen (wie die +32 von °C zu °F) fallen heraus, weil nur Abweichungen vom Mittelwert
zählen, Skalierungsfaktoren dagegen wirken multiplikativ:

<Formula tex={String.raw`\operatorname{cov}(a x + b,\; c y + d) = a \cdot c \cdot \operatorname{cov}(x, y)`} />

Von °C zu °F wird die Kovarianz also mit 1,8 multipliziert, von Kugeln zu € mit 2,5. Die Korrelation teilt durch
beide Standardabweichungen, in denen dieselben Faktoren stecken, sodass sie sich kürzen:

<Formula tex={String.raw`r = \frac{\operatorname{cov}(x, y)}{s_x \, s_y} = \operatorname{cov}\!\left(\frac{x - \bar x}{s_x},\, \frac{y - \bar y}{s_y}\right)`} />

Die rechte Seite sagt: r ist die Kovarianz der beiden z-Werte. Ein z-Wert misst, wie viele Standardabweichungen ein
Wert vom Mittelwert entfernt liegt, und hat daher keine Einheit. Genau das siehst du, wenn du standardisierst.

**Fazit:** Die Kovarianz verrät die Richtung eines Zusammenhangs, aber ihre Größe hängt von den Einheiten ab, du
kannst sie also nicht zwischen Variablen oder Studien vergleichen. Gib die Korrelation r an, wenn du ein
einheitenloses Maß dafür willst, wie stark sich zwei Variablen gemeinsam bewegen.
