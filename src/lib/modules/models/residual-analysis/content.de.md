<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Eine Gerade lässt sich immer anpassen, und R² sagt dir, wie viel der Streuung sie erklärt. Ob eine Gerade aber
überhaupt das richtige Modell ist, verrät R² nicht. Das zeigen die **Residuen** – das, was die Gerade nicht
erklärt: Passt das Modell, sehen sie aus wie zufälliges Rauschen um null, und jedes erkennbare Muster ist ein
Warnsignal.

Hier wird der Energieverbrauch von Maschinen gegen ihre Laufzeit angepasst. Wechsle das Datenmuster und
vergleiche das Streudiagramm mit dem Residuenplot darunter.

<Simulation />

<TryThis>

- Starte mit dem Muster **Gekrümmt** und der Geraden. Merk dir R² und sieh dir dann den Residuenplot an: Welche
  Form bilden die Residuen und der gleitende Mittelwert?
- Wechsle das Modell auf **Quadratische Kurve**. Was passiert mit dem U in den Residuen, mit R² und mit dem
  residualen Standardfehler?
- Wähle **Fächert auf**. Wo auf der Laufzeitachse sind die Residuen klein, wo groß? Was heißt das für eine
  Vorhersage bei 2 Stunden im Vergleich zu einer bei 9 Stunden?
- Vergleiche das Muster **Linear** bei Rauschen **3** und **9**. Der Residuenplot bleibt ohne Muster, aber R²
  sinkt deutlich. Ist ein niedrigeres R² dasselbe wie ein falsches Modell?
- Wähle **Ein Ausreißer** und drücke ein paar Mal **Neuer Zufallslauf**: Wie steht der residuale Standardfehler im
  Vergleich zum linearen Muster bei gleichem Rauschen?

</TryThis>

## Was ein Residuum ist

Ein **Residuum** ist der Teil einer Beobachtung, den das Modell nicht erklärt: der beobachtete Wert minus der
angepasste Wert.

<Formula tex={String.raw`e_i = y_i - \hat y_i`} />

Bei einer Kleinste-Quadrate-Geraden haben die Residuen immer genau den Mittelwert 0, das allein sagt also nichts
über die Anpassung. Ein gutes Modell hinterlässt Residuen, die

- **ohne Muster** um 0 streuen (kein U, kein Trend im gleitenden Mittelwert),
- für alle angepassten Werte ungefähr die **gleiche Streuung** haben,
- keinen einzelnen Extrempunkt enthalten, der die Anpassung dominiert.

Der residuale Standardfehler fasst ihre typische Größe zusammen:

<Formula tex={String.raw`s = \sqrt{\frac{\sum_{i=1}^{n} e_i^2}{n - p - 1}}`} />

Dabei ist p die Zahl der Prädiktoren (1 bei der Geraden, 2 bei der quadratischen Kurve). Der Diagnosetext in der
Simulation beschreibt das Muster, mit dem die Daten erzeugt wurden; bei echten Daten liest du es selbst aus dem
Plot ab.

**Fazit:** Ein hohes R² beweist nicht, dass das Modell stimmt. Schau immer auf den Residuenplot: Krümmung,
Auffächern und Ausreißer zeigen sich dort, auch wenn R² gut aussieht.
