<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein flexibleres Modell kann den Daten, mit denen es trainiert wurde, immer genauer folgen. Ein Polynom vom Grad
n − 1 geht durch jeden von n Punkten, macht auf den Trainingsdaten also gar keinen Fehler. Die Punkte sind aber der
wahre Zusammenhang plus Rauschen, und ein Modell, das jeden Punkt trifft, hat auch das Rauschen gelernt.

Das ist **Overfitting** (Überanpassung). Entscheidend ist nicht, wie gut ein Modell die Daten beschreibt, die du
schon hast, sondern wie gut es Daten vorhersagt, die es noch nie gesehen hat. Ein zu einfaches Modell verfehlt das
echte Muster (**Underfitting**). Ein zu flexibles Modell jagt dem Rauschen hinterher, und seine Kurve ändert sich
von Stichprobe zu Stichprobe stark.

Unten folgen die Besucher einer Website pro Stunde über den Tag einer glatten Kurve plus Rauschen. Du passt ein
Polynom an eine kleine Trainingsmenge an und prüfst es an einer getrennten Testmenge aus demselben Prozess.

<Simulation />

<TryThis>

- Vergleiche Grad 0, 1 und 3. Welcher ist zu starr für den Tagesverlauf, und woran siehst du das schon am
  Trainingsfehler?
- Stelle n auf 15 und den Grad auf 14. Die Kurve geht durch jeden Trainingspunkt, der RMSE im Training liegt nahe
  bei 0. Was passiert mit dem RMSE im Test?
- Erhöhe den Grad von 0 bis 15 und schau auf das zweite Diagramm. Bei welchem Grad ist der Testfehler am
  kleinsten? Ist das auch der beste Grad für den Trainingsfehler?
- Erhöhe n auf 60 und suche den besten Grad erneut. Senke n dann auf 10. Wohin wandert der beste Grad?
- Hake **Anpassungen an 10 andere Trainingsstichproben zeigen** an und vergleiche Grad 1 mit Grad 12. Bei Grad 1
  stimmen die dünnen Kurven untereinander überein, verfehlen aber die Wahrheit. Bei Grad 12 streuen sie wild.
  Das ist Bias gegen Varianz.
- Erhöhe das Rauschen auf 40 und senke es dann auf 2. Wie verändert sich der beste Grad, und warum verleitet eine
  verrauschte Stichprobe zum Overfitting?

</TryThis>

## Messen und was du tun kannst

Den Fehler auf einer Datenmenge gibt man meist als Wurzel des mittleren quadratischen Fehlers an (RMSE), die typische Größe eines
Vorhersagefehlers in der Einheit der Daten:

<Formula tex={String.raw`\text{RMSE} = \sqrt{\frac{1}{m}\sum_{i=1}^{m}\left(y_i - \hat y_i\right)^2}`} />

Auf den Trainingsdaten wird er mit wachsender Flexibilität nur immer kleiner. Auf den Testdaten fällt er zuerst und
steigt dann wieder, es entsteht ein U. Der tiefste Punkt des U ist der beste Kompromiss.

Dahinter steckt ein Zielkonflikt. Der erwartete quadratische Fehler bei neuen Daten setzt sich aus drei Teilen
zusammen:

<Formula tex={String.raw`\text{erwarteter Testfehler} = \text{Bias}^2 + \text{Varianz} + \text{Rauschen}`} />

Der **Bias** ist der systematische Fehler eines zu einfachen Modells: Selbst mit unendlich vielen Daten würde eine
Gerade keiner Kurve folgen. Die **Varianz** gibt an, wie stark sich die angepasste Kurve von einer Trainingsstichprobe
zur nächsten ändert, und sie ist bei einem flexiblen Modell groß. Das **Rauschen** ist der Teil der Daten, den
niemand vorhersagen kann. Mehr Flexibilität senkt den Bias und erhöht die Varianz.

In der Praxis:

- Beurteile ein Modell an Daten, die es nicht gesehen hat: Halte eine **Testmenge** zurück oder nutze
  **Kreuzvalidierung**, die die Daten in mehrere Teile zerlegt und jeden Teil nacheinander als Testmenge verwendet.
- Wähle das Modell nicht nach dem Trainingsfehler. Er bevorzugt immer das flexibelste Modell.
- Bei ähnlichem Testfehler nimm das **einfachste** Modell. Es lässt sich leichter erklären und ist meist stabiler.
- Mehr Daten erlauben mehr Komplexität: Der beste Grad wächst mit n. Stärker verrauschte Daten verlangen
  einfachere Modelle.

**Fazit:** Ein Modell, das deine Daten perfekt trifft, hat wahrscheinlich das Rauschen gelernt. Teste es an Daten, die
es nicht gesehen hat, und wähle das einfachste Modell, das dort gut abschneidet.
