<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Die Miete einer Wohnung hängt von ihrer Wohnfläche und ihrer Zimmerzahl ab. Große Wohnungen haben aber meist auch mehr Zimmer, die beiden Einflussgrößen laufen also gemeinsam. Nimmst du beide in eine Regression auf, kann das Modell Mieten gut vorhersagen, aber kaum sagen, _welche_ der beiden Größen wie viel bewirkt. Dieses Problem heißt **Multikollinearität**.

Unten sind die wahren Effekte fest: Jeder zusätzliche m² kostet 8 €, jedes zusätzliche Zimmer 60 €. Du bestimmst, wie stark Fläche und Zimmer korreliert sind (ρ). Jeder Zug ist eine neue Stichprobe von Wohnungen, aus der die Regression beide Effekte schätzt. Die Zimmerzahl ist hier der Einfachheit halber eine kontinuierliche Zahl.

<Simulation />

<TryThis>

- Stelle **ρ = 0** ein und ziehe einzelne Stichproben. Setze dann **ρ = 0,95** und vergleiche die ±2-SE-Balken von b̂₁ und b̂₂. Welcher wächst relativ stärker, und wie verändert sich der VIF?
- Ziehe bei **ρ = 0,95** **200 Stichproben**. Warum bilden die (b̂₁, b̂₂)-Paare eine dünne, diagonale Ellipse? Was heißt es, wenn b̂₁ zu hoch ausfällt? Wie oft hat b̂₂ sogar das falsche Vorzeichen?
- Vergleiche die Streuungstabelle bei ρ = 0 und ρ = 0,95: Die SD von b̂₂ explodiert, die SD der vorhergesagten Miete der typischen Wohnung bleibt fast gleich. Und bei der ungewöhnlichen Wohnung (groß, aber wenige Zimmer)? Warum ist sie betroffen?
- Erhöhe **n** bei ρ = 0,95 von 30 auf 500. Schrumpfen die Standardfehler? Ändert sich der VIF?
- Vergleiche das mittlere R² bei ρ = 0 und ρ = 0,95. Wird die Anpassung schlechter?

</TryThis>

## Warum die Standardfehler explodieren

Bei einer Regression mit Achsenabschnitt gilt für die Varianz des geschätzten Koeffizienten von Einflussgröße j

<Formula tex={String.raw`\operatorname{Var}(\hat b_j) = \frac{\sigma^2}{(n-1)\,s_j^2}\cdot \mathrm{VIF}_j, \qquad \mathrm{VIF}_j = \frac{1}{1 - R_j^2}`} />

Dabei ist σ² die Varianz des Rauschens, s_j² die Stichprobenvarianz der Einflussgröße j und R_j² das R², wenn du Einflussgröße j mit allen anderen erklärst. Bei nur zwei Einflussgrößen ist R_j² einfach das Quadrat der Korrelation r zwischen ihnen. Bei r = 0,95 liegt der VIF bei etwa 10, der Standardfehler ist also etwa √10 ≈ 3-mal so groß wie bei unkorrelierten Einflussgrößen.

Ein größeres n verkleinert den Faktor 1/(n − 1) und damit den Standardfehler, der VIF bleibt aber. Er hängt nur davon ab, wie ähnlich sich die Einflussgrößen sind. Und weil Vorhersagen für Wohnungen nach dem üblichen Muster nur die _Kombination_ b̂₁·Fläche + b̂₂·Zimmer brauchen, gleichen sich die Fehler von b̂₁ und b̂₂ gegenseitig aus. Bei einer Wohnung, die das Muster bricht, fällt dieser Schutz weg.

**Fazit:** Multikollinearität macht einzelne Koeffizienten unzuverlässig, nicht aber die Vorhersagen des Modells für typische Fälle. Willst du einzelne Effekte deuten, brauchst du unabhängig variierende Einflussgrößen, deutlich mehr Daten – oder du lässt eine der beiden weg oder fasst sie zusammen.
