<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein Diagramm ist ein Argument. Die Zahlen dahinter können völlig korrekt sein, und das Bild führt trotzdem zum
falschen Schluss, denn ein paar Gestaltungsentscheidungen bestimmen, was dem Auge auffällt: wo eine Achse beginnt,
welcher Zeitabschnitt gezeigt wird, wie viele Achsen es gibt. Keiner der folgenden Tricks braucht eine falsche Zahl.

Wähle einen Trick und vergleiche ein ehrliches mit einem irreführenden Diagramm, beide aus denselben Daten. Zu jedem
Trick steht dort, was das Auge schließt und was tatsächlich stimmt. Alle Daten hier sind erfunden.

<Simulation />

<TryThis>

- **Abgeschnittene Achse:** Beginnt die Achse bei 10 %, wirkt Balken B viermal so hoch wie Balken A. Ziehe den Start
  Schritt für Schritt auf 0. Ab welchem Start ist das Bild nicht mehr dramatisch? Was zeigt der Lie-Faktor am Ende?
- Stelle den Start auf 9 % ein. Die Balken unterscheiden sich optisch noch immer stark, obwohl sich der Unterschied
  in den Daten nicht geändert hat. Warum leidet ein Balkendiagramm unter einer abgeschnittenen Achse mehr als ein
  Punkt- oder Liniendiagramm?
- **Herausgepicktes Zeitfenster:** Klicke auf **Steilsten Einbruch finden**. Lies das rechte Diagramm, als wäre es
  die ganze Geschichte, und sieh dann das linke an. Was sagt der Trend im Fenster, was über fünf Jahre?
- Klicke auf **Steilsten Anstieg finden** und verkürze dann das Fenster auf 3 Monate. Klicke ein paarmal auf
  **Neue Zufallsdaten**: Findest du immer ein Fenster, das Wachstum „beweist“, und ein anderes, das Rückgang
  „beweist“?
- **Zwei y-Achsen:** Klicke auf **Linien zur Deckung bringen**. Verschiebe dann **Rechte Achse: Maximum**, bis die
  Linien auseinanderdriften. Was hat sich am Bild geändert, und was an den Daten?
- Im ehrlichen Diagramm sind beide Reihen auf 100 indexiert. Sieht es noch so aus, als verursache die eine die
  andere? Die Korrelation ist hoch, warum bedeutet sie hier trotzdem nichts?

</TryThis>

## Was das Auge sieht, was stimmt, wie du es prüfst

**Abgeschnittene Achse.** Die Höhe eines Balkens soll proportional zu seinem Wert sein, deshalb muss die Achse bei
null beginnen. Beginnt sie bei 10 %, zeigen die Balken den Unterschied von 0,6 Prozentpunkten, nicht die Raten. Das
Auge liest das Verhältnis der Höhen: 4 zu 1, während die Daten 10,8 zu 10,2 sagen, also etwa 6 % mehr. _So
prüfst du es:_ Lies die erste Zahl an der y-Achse, bevor du dir die Balken ansiehst.

**Herausgepicktes Zeitfenster.** Jede verrauschte Reihe geht auf und ab, auch wenn sie insgesamt langsam steigt.
Zeigt man nur die Monate, in denen sie fiel, sieht es nach einer Krise aus, zeigt man nur die Monate, in denen sie
stieg, nach einem Boom. Beim Hineinzoomen wird zudem die y-Achse gestreckt, sodass kleine Schwankungen groß wirken.
_So prüfst du es:_ Frage nach dem ganzen Zeitraum und danach, warum gerade dieses Start- und Enddatum gewählt wurde.

**Zwei y-Achsen.** Mit zwei unabhängigen Skalen kannst du jede Linie so dehnen, dass beide übereinander liegen, und
zwei beliebige Reihen, die beide nach oben laufen, wirken „verbunden“. Ihre gemeinsame Richtung ist ein gemeinsamer
Trend über die Zeit, und ein gemeinsamer Trend allein belegt keinen Zusammenhang (siehe Korrelation). _So prüfst du
es:_ Sei bei jedem Diagramm mit zwei y-Achsen misstrauisch und verlange beide Reihen auf einer Achse, indexiert
oder in getrennten Diagrammen.

Zwei weitere Klassiker, die hier nicht gezeigt werden: **3D-Kreisdiagramme** kippen den Kreis, sodass Stücke vorne
größer wirken als gleich große Stücke hinten; und **Symbole oder Flächen, die in einer Dimension skaliert
werden**: Verdoppelst du die Höhe eines Bildes, verdoppelt sich auch die Breite, die Fläche ist also viermal so
groß, der Wert aber nur doppelt so groß.

## Der Lie-Faktor

Edward Tufte hat die Verzerrung einer Grafik mit dem **Lie-Faktor** gemessen: Größe des Effekts in der Grafik geteilt
durch Größe des Effekts in den Daten.

<Formula tex={String.raw`\text{Lie-Faktor} = \frac{\text{Effekt in der Grafik}}{\text{Effekt in den Daten}}, \qquad \text{Effekt} = \frac{\text{B} - \text{A}}{\text{A}}`} />

Ein ehrliches Diagramm hat einen Lie-Faktor von 1. Im Balkendiagramm ist der Effekt in der Grafik der relative
Unterschied der Balkenhöhen, der Effekt in den Daten der relative Unterschied der Werte. Ein Lie-Faktor weit über 1
heißt, die Grafik übertreibt, einer weit unter 1, sie spielt den Unterschied herunter.

**Fazit:** Bevor du einem Diagramm glaubst, prüfe den Achsenanfang, frage nach dem ganzen Zeitraum und sei bei zwei
y-Achsen vorsichtig. Dieselben Zahlen können gegensätzliche Geschichten erzählen, die Frage lautet also nie nur
„Was sagen die Daten?“, sondern auch „Wie wurden sie gezeichnet?“.
