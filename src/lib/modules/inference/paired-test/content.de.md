<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Du misst den Ruhepuls von 12 Personen und noch einmal nach 8 Wochen Training. Jetzt hast du zwei Spalten mit Zahlen.
Sind das zwei unabhängige Stichproben? Nein: Die zweite Spalte ist die erste, nur noch einmal gemessen. Manche
Menschen haben einen Ruhepuls von 55, andere von 85, und dieser Unterschied zwischen den Personen ist weit größer als
das, was das Training bei einer einzelnen Person bewirkt.

Ein ungepaarter Test weiß davon nichts. Er sieht zwei breite, überlappende Wolken von Werten und schließt, dass sich
die Mittelwerte nicht unterscheiden lassen. Ein gepaarter Test zieht zuerst jede Person von sich selbst ab. Die großen
Unterschiede zwischen den Personen heben sich auf, übrig bleibt die Veränderung jeder Person: klein, aber
einheitlich.

Unten kannst du die Verbindungslinien ein- und ausschalten. Ohne sie siehst du zwei Wolken. Mit ihnen siehst du 12
Personen, von denen fast alle nach unten gegangen sind.

<Simulation />

<TryThis>

- Schalte **Paare zeigen** aus und wieder an. Erkennst du ohne die Linien mit bloßem Auge, dass der Puls gesunken ist?
  Wie viele Personen sind mit den Linien nach unten gegangen?
- Vergleiche die beiden p-Werte bei den Standardeinstellungen. Dieselben 24 Zahlen ergeben zwei verschiedene Urteile.
  Welche Analyse hat den kleineren Standardfehler, und um welchen Faktor (siehe die letzte Kennzahl)?
- Ziehe **Wie verschieden die Personen sind (SD)** auf 0. Alle haben jetzt denselben Basispuls. Was passiert mit der
  Korrelation, mit den beiden Standardfehlern und mit den beiden p-Werten?
- Stelle **Wie verschieden die Personen sind (SD)** auf 15. Hat der ungepaarte Test noch eine Chance, den Effekt zu
  finden? Verliert der gepaarte Test an Trennschärfe?
- Stelle **Wahrer Effekt des Trainings** auf 0 und klicke ein paar Mal auf **Neuer Zufallslauf**. Beide Tests sollten
  nichts finden. Liefert der gepaarte Test zufällig häufiger ein „signifikantes“ Ergebnis als der ungepaarte?
- Stelle den Effekt auf 0,5 oder −10. Ab welcher Effektgröße stimmen die beiden Tests überein?

</TryThis>

## Der gepaarte t-Test ist ein Einstichproben-Test

Berechne die Veränderung jeder Person und vergiss die ursprünglichen Spalten:

<Formula tex={String.raw`d_i = \text{nachher}_i - \text{vorher}_i,\qquad t = \frac{\bar d}{s_d/\sqrt{n}},\qquad \text{df} = n - 1`} />

Das ist ein Einstichproben-t-Test der Differenzen gegen 0. Er hat nur n − 1 Freiheitsgrade, denn es gibt nur n
Differenzen. Der ungepaarte Test hat fast doppelt so viele, zahlt dafür aber mit einem größeren Standardfehler.

Der Grund ist die Varianz einer Differenz:

<Formula tex={String.raw`\operatorname{Var}(d) = \sigma^2_{\text{vorher}} + \sigma^2_{\text{nachher}} - 2\,\operatorname{cov}(\text{vorher},\text{nachher})`} />

Der ungepaarte Test ignoriert den Kovarianzterm praktisch. Wird dieselbe Person zweimal gemessen, sind vorher und
nachher stark korreliert, die Kovarianz ist groß, und ihr Abzug entfernt den größten Teil der Varianz. Das ist derselbe
Trick wie bei CUPED: Nutze, was du über die Ausgangslage jeder Einheit weißt, um Rauschen zu entfernen, das mit dem
Effekt nichts zu tun hat.

## Wann sind Daten gepaart?

Daten sind gepaart, wenn jeder Wert in einer Gruppe einen natürlichen Partner in der anderen hat: dieselbe Person,
zweimal gemessen (vorher und nachher), dieselbe Einheit unter zwei Bedingungen, Zwillinge, zugeordnete Paare, das
linke und das rechte Auge eines Patienten. Entscheidend ist, wie die Daten erhoben wurden, nicht, wie sie aussehen.

Gepaarte Daten ungepaart auszuwerten ist trotzdem zulässig, verschenkt aber Trennschärfe: Der Test ist konservativ und
findet weniger echte Effekte. Umgekehrt ist es falsch. Sind die Gruppen unabhängig, etwa zwei zufällige Gruppen von
Besuchern in einem A/B-Test, gibt es keinen Partner zum Abziehen, und ein gepaarter Test würde eine Paarung erfinden,
die es nicht gibt. Auch Zeilen nur deshalb zu paaren, weil sie in einer Tabelle an derselben Position stehen, führt in
die Irre.

**Fazit:** Wenn dieselben Einheiten zweimal gemessen werden, nimm den gepaarten Test. Er betrachtet die Veränderung jeder
Einheit, entfernt die Unterschiede zwischen den Einheiten und findet Effekte, die der ungepaarte Test im Rauschen
übersieht. Je stärker vorher und nachher korreliert sind, desto mehr gewinnst du.
