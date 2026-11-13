<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Jeder Test kann auf zwei Arten danebenliegen – wie ein Gericht: Es kann einen Unschuldigen verurteilen (ein **Fehlalarm**,
Fehler 1. Art) oder einen Schuldigen freisprechen (ein **übersehener Effekt**, Fehler 2. Art). Wie oft du den ersten Fehler
in Kauf nimmst, legst du selbst fest – das ist α. Wie oft der zweite passiert, hängt davon ab, wie groß der echte Effekt ist und wie viele Daten du hast.

Eine Bäckerei behauptet, ihre Brote wiegen 500 g. Du wiegst n Brote und testest H₀: μ = 500 g gegen „die Brote sind zu leicht“.
Die linke Kurve zeigt, wie das Stichprobenmittel aussieht, wenn H₀ stimmt, die andere, wie es aussieht, wenn der wahre
Mittelwert μ₁ ist. Der Einfachheit halber ist die Standardabweichung σ hier bekannt.

<Simulation />

<TryThis>

- Stelle α von 0,05 auf 0,01. Der kritische Wert rückt von 500 g weg. Was passiert mit α, was mit β und der Power?
- Erhöhe n von 20 auf 80. Beide Kurven werden schmaler – warum? Welche schattierten Flächen schrumpfen, welche wächst?
- Schiebe μ₁ näher an 500 g. Wie verändert sich die Überlappung der Kurven und was passiert mit der Power? Und bei μ₁ = 500 g?
- Wechsle bei gleichem α zur zweiseitigen Alternative. Warum sinkt die Power ein wenig, obwohl der wahre Mittelwert weiterhin unter 500 g liegt?
- Drücke ein paar Mal auf **1.000 Tests in jeder Welt durchführen**. Wie nah kommen simuliertes α und simulierte Power an die berechneten Werte?

</TryThis>

## So werden α, β und Power berechnet

Das Stichprobenmittel aus n Broten hat den Standardfehler

<Formula tex={String.raw`\mathrm{SE} = \frac{\sigma}{\sqrt{n}}`} />

und ist näherungsweise normalverteilt – um μ₀ in der H₀-Welt, um μ₁ in der H₁-Welt. Bei der einseitigen Alternative μ &lt; μ₀
lehnst du H₀ ab, wenn das Stichprobenmittel unter dem kritischen Wert liegt:

<Formula tex={String.raw`\bar{x}_{\text{crit}} = \mu_0 - z_{1-\alpha}\cdot \mathrm{SE}`} />

Die Fläche der H₀-Kurve unter diesem Wert ist per Konstruktion α. Die Fläche der H₁-Kurve darüber ist β, der Rest ist die Power:

<Formula tex={String.raw`\text{Power} = 1-\beta = \Phi\!\left(\frac{\bar{x}_{\text{crit}} - \mu_1}{\mathrm{SE}}\right)`} />

A/B-Tests folgen derselben Logik, nur mit der Differenz zweier Raten statt eines Mittelwerts; das
[Modul zur Stichprobengröße](../../ab-testing/sample-size/) macht daraus ein Planungswerkzeug.

**Fazit:** α wählst du, β ist der Preis dafür. Ein kleineres α macht Fehlalarme seltener, lässt aber mehr echte Effekte
durchrutschen. Beide Fehler zugleich verkleinerst du nur mit mehr Daten – oder einem größeren Effekt.
