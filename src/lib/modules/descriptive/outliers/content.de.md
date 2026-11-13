<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein Ausreißer ist ein Wert, der weit weg vom Rest liegt. Er kann ein Fehler sein – ein Tippfehler, ein defekter Sensor –
oder die interessanteste Beobachtung deiner Daten. Deshalb markierst du Ausreißer, schaust sie dir an und entscheidest
erst dann, was du tust. Lösche sie nie blind.

Unten siehst du 20 Reaktionszeiten in Millisekunden. Eine abgelenkte Versuchsperson oder ein Tippfehler (3.500 statt 350) kann einen Extremwert erzeugen. Zwei gängige Regeln entscheiden, was als Ausreißer gilt, und die Tabelle zeigt,
welche Kennzahlen ein Ausreißer mitzieht.

<Simulation />

<TryThis>

- Klicke auf **Tippfehler hinzufügen**. Welche Kennzahlen springen – Mittelwert, Median, Standardabweichung, IQR –, und
  welche bewegen sich kaum? Vergleiche die Spalten „Alle Punkte“ und „Ohne Markierte“.
- Zieh den Tippfehler zurück auf 350 ms (oder doppelklicke ihn). Markiert die Boxplot-Regel ihn noch? Was passiert mit
  dem Mittelwert?
- Füge dreimal einen Tippfehler hinzu und wechsle zwischen den Regeln. Die Boxplot-Regel markiert alle drei, die
  z-Wert-Regel mit k = 3 keinen: Die Extremwerte blähen Mittelwert und Standardabweichung auf, daher bleibt ihr eigenes
  z klein. Senke k auf 2 – jetzt werden sie markiert. Lies dazu den Hinweis unter dem Diagramm.
- Klicke auf **Zurücksetzen**. Zieh die drei langsamsten Punkte auf etwa 560, 610 und 680 ms: ein langer rechter
  Ausläufer, typisch für Reaktionszeiten. Die Boxplot-Regel markiert alle drei. Sind das Fehler oder einfach langsame,
  aber echte Durchgänge?

</TryThis>

## Zwei Regeln

Die **Boxplot-Regel** (Tukey) markiert jeden Wert jenseits der Zäune, 1,5 IQR unter dem ersten oder über dem dritten
Quartil:

<Formula tex={String.raw`x < Q_1 - 1{,}5\,\mathrm{IQR} \quad\text{oder}\quad x > Q_3 + 1{,}5\,\mathrm{IQR}, \qquad \mathrm{IQR} = Q_3 - Q_1`} />

Die **z-Wert-Regel** misst, wie viele Standardabweichungen ein Wert vom Mittelwert entfernt ist, und markiert |z| über
einer Schwelle k, oft 3:

<Formula tex={String.raw`z = \frac{x - \bar{x}}{s}`} />

Die Quartile kümmern sich kaum um ein paar Extremwerte, aber x̄ und s werden aus allen Werten berechnet, auch aus den
Ausreißern. Ein Ausreißer zieht also den Mittelwert zu sich und bläht s auf, was sein eigenes z verkleinert. Bei n
Werten kann |z| höchstens (n − 1)/√n werden – etwa 4,25 bei n = 20 – und bei n ≤ 10 kann eine Schwelle von 3 gar nicht
mehr auslösen.

Derselbe Effekt erklärt die Tabelle: Mittelwert und Standardabweichung reagieren stark auf einen Ausreißer, Median und
IQR kaum.

## Fazit

Markieren, prüfen, dann entscheiden. Ein markierter Wert ist eine Frage, kein Urteil. Wenn Ausreißer möglich sind,
gib Median und IQR neben – oder statt – Mittelwert und Standardabweichung an.
