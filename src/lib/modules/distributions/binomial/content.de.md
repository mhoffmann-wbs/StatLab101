<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Viele Ergebnisse sind Ja/Nein-Entscheidungen: Ein Besucher kauft oder kauft nicht, eine E-Mail wird angeklickt oder ignoriert, ein Freiwurf
geht rein oder daneben. Einen einzelnen solchen Versuch nennt man **Bernoulli-Versuch**: Erfolg mit Wahrscheinlichkeit p, sonst Misserfolg.
Zählst du die Erfolge in n unabhängigen Versuchen, erhältst du die **Binomialverteilung**. Unten trifft ein Werfer jeden Freiwurf mit
Wahrscheinlichkeit p und wirft in jedem Durchgang n-mal. Die Punkte zeigen die exakte Wahrscheinlichkeit jeder Trefferzahl, die Balken,
wie oft diese Trefferzahl in deinen simulierten Durchgängen tatsächlich vorkam.

<Simulation />

Die Simulation hat ein zweites Beispiel, das **Galtonbrett** (oben im Panel umschalten). Eine Kugel fällt durch n Nagelreihen und springt an jeder
mit Wahrscheinlichkeit p nach rechts. Ihr Fach ist die Anzahl der Rechtssprünge, also eine Summe aus n Bernoulli-Versuchen, und die Fächer füllen sich
wie eine Binomialverteilung. Schalte die Normalverteilung als Näherung ein, um die Glockenkurve zu sehen, der sich die Binomialverteilung für größere n annähert.

Das dritte Beispiel ist **Raten** bei einem Multiple-Choice-Test. Jede der n Fragen hat m Antwortmöglichkeiten, ein blinder Tipp stimmt also mit
Wahrscheinlichkeit p = 1/m. Du bestehst mit mindestens k richtigen Antworten. Optional weißt du einige Antworten sicher und rätst nur den Rest: Dein
Ergebnis ist dann die Zahl der gewussten Antworten plus eine binomialverteilte Zahl richtiger Tipps. Der markierte Bereich zeigt die Ergebnisse, mit denen du bestehst, die gestrichelte Linie dein erwartetes Ergebnis.

<TryThis>

- Stelle **n = 1** ein und lass 1.000 Durchgänge laufen. Es gibt nur zwei mögliche Ergebnisse, 0 und 1. Wie verhält sich der Anteil der Einsen zu p?
- Lass n = 20 und vergleiche **p = 0,5** mit **p = 0,1**. Welche Verteilung ist symmetrisch? Wo häuft sich die andere, und wohin zieht sich ihr langer Ausläufer?
- Setze p = 0,3 und erhöhe n bis auf 100. Welche Form nimmt die Verteilung an, und wie verändern sich Mittelwert und Streuung?
- Wähle bei n = 20 und p = 0,3 **mindestens k** und schiebe k auf 10. Wie wahrscheinlich sind 10 oder mehr Treffer? Stimmt der simulierte Anteil nach einigen Tausend Durchgängen damit überein?
- Verändere p und beobachte das schattierte Band um den Mittelwert. Bei welchem p ist die Streuung für festes n am größten?
- _Galtonbrett:_ Setze n = 10 und p = 0,5 und lass 1.000 Kugeln fallen. Wie nah liegen die Balken an den Punkten, und wie ändert sich die Form bei n = 20?
- _Galtonbrett:_ Schalte die Normalnäherung ein und setze p = 0,1. Ab welchem n folgt die Kurve den Balken gut, und wo versagt sie nahe 0?
- _Raten:_ Lass n = 20 mit 4 Antwortmöglichkeiten und Bestehensgrenze 10. Wie wahrscheinlich ist es, durch reines Raten zu bestehen? Erhöhe dann die Zahl der sicher gewussten Antworten, bis Bestehen wahrscheinlicher ist als nicht, und bis es mindestens 90 % sind. Wie viele brauchst du?
- _Raten:_ Vergleiche 2 und 5 Antwortmöglichkeiten bei demselben Test. Wie ändert sich die Bestehenschance, und wo liegt das erwartete Ergebnis relativ zur Bestehensgrenze?

</TryThis>

## Die wichtigsten Formeln

Ein Bernoulli-Versuch X nimmt mit Wahrscheinlichkeit p den Wert 1 (Erfolg) an, sonst 0:

<Formula tex={String.raw`P(X = 1) = p, \qquad P(X = 0) = 1 - p`} />

Die Anzahl der Erfolge in n unabhängigen Versuchen ist binomialverteilt. Es gibt C(n, k) Möglichkeiten, k Erfolge auf n Versuche zu
verteilen, und jede dieser Anordnungen hat dieselbe Wahrscheinlichkeit:

<Formula tex={String.raw`P(X = k) = \binom{n}{k}\, p^{k}\,(1-p)^{\,n-k}, \qquad k = 0, 1, \dots, n`} />

Mittelwert und Varianz ergeben sich aus der Summe von n unabhängigen Bernoulli-Versuchen:

<Formula tex={String.raw`\mathbb{E}[X] = n\,p, \qquad \operatorname{Var}(X) = n\,p\,(1-p), \qquad \sigma = \sqrt{n\,p\,(1-p)}`} />

Der Mittelwert wächst proportional zu n, die Standardabweichung nur mit √n. Die Streuung ist bei p = 0,5 am größten und geht gegen 0,
wenn p sich 0 oder 1 nähert. Für p weit von 0,5 und kleines n ist die Verteilung schief; mit wachsendem n wird sie immer glockenförmiger.

Im A/B-Testing ist die Zahl der Conversions unter n Besuchern binomialverteilt, mit der wahren Conversion-Rate als p. Deshalb schwanken
Conversion-Raten von Stichprobe zu Stichprobe, und deshalb ist der Standardfehler einer Rate √(p(1−p)/n).

**Fazit:** Die Binomialverteilung zählt Erfolge in n unabhängigen Ja/Nein-Versuchen. Sie ist um n·p zentriert, ihre Streuung beträgt
√(n·p·(1−p)), und für größeres n sieht sie wie eine Glockenkurve aus.
