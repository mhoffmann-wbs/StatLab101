<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein hypothetischer Screening-Test für eine seltene Erkrankung ist „zu 95 % genau“: Er schlägt bei 90 % der Erkrankten
an und gibt 95 % der Nicht-Erkrankten Entwarnung. Dein Test ist positiv. Wie wahrscheinlich ist es, dass du die
Erkrankung wirklich hast? Viele sagen „etwa 90 %“ oder „95 %“ – doch die Antwort hängt auch davon ab, wie häufig die
Erkrankung überhaupt ist.

Am leichtesten siehst du das, wenn du Personen zählst. Unten werden 1.000 Personen getestet; stelle die Zahlen ein und
schau, wer wo landet. Der Test ist erfunden und dient nur der Veranschaulichung – kein medizinischer Rat.

<Simulation />

Die Simulation hat ein zweites Beispiel, einen **Spamfilter** (oben im Panel umschalten). Ein Teil der eingehenden E-Mails
ist Spam, und ein Wort wie „gratis“ steckt in vielen Spam-Mails, aber auch in einigen normalen. Eine E-Mail enthält das Wort:
Wie wahrscheinlich ist sie Spam? Die Logik ist dieselbe wie beim Test – erst die Grundrate, dann der Hinweis –, nur dass das
„positive Ergebnis“ jetzt „enthält das Wort“ heißt. Mit **Zwei Wörter** wird das Ergebnis des ersten Worts zum Ausgangspunkt für das zweite.

<TryThis>

- Starte mit den Voreinstellungen (1 % Prävalenz, 90 % Sensitivität, 95 % Spezifität). Wie viele der etwa 59 positiven
  Ergebnisse sind richtig positiv? Vergleiche in der hervorgehobenen Gruppe die gefüllten Quadrate mit den gefüllten Kreisen.
- Erhöhe die Prävalenz auf **20 %**. Wie ändert sich die Wahrscheinlichkeit nach einem positiven Test, und warum
  schrumpft die Gruppe der falsch Positiven im Verhältnis zu den richtig Positiven?
- Zurück zu den Voreinstellungen. Was hilft mehr: die Spezifität auf **99,9 %** oder die Sensitivität auf **99,9 %** zu erhöhen?
- Klicke nach einem positiven Ergebnis auf **Nochmal testen**: Die Wahrscheinlichkeit wird zur neuen Prävalenz, als würden
  die Positiven ein zweites, unabhängiges Mal getestet. Mach das zweimal – wie wächst die Wahrscheinlichkeit?
- Wechsle zu **Test negativ**. Wie verlässlich ist ein negatives Ergebnis bei 1 % Prävalenz – und bei 50 %?
- _Spamfilter:_ Behalte die Voreinstellungen (20 % Spam, das Wort in 60 % der Spam- und 5 % der normalen Mails). Wie viele der Mails mit dem Wort sind Spam? Senke nun die Grundrate auf 2 % – was passiert mit den Fehlalarmen?
- _Spamfilter:_ Wechsle zu **Zwei Wörter** und wähle beide Wörter als ziemlich typisch für Spam. Wie weit steigt die Wahrscheinlichkeit nach dem zweiten Wort, und was hat die Unabhängigkeitsannahme damit zu tun?

</TryThis>

## Der Satz von Bayes

D steht für „erkrankt“ und + für „Test positiv“. Der Test liefert uns P(+ | D) (die **Sensitivität**) und P(− | ¬D)
(die **Spezifität**, also P(+ | ¬D) = 1 − Spezifität). Gesucht ist die Umkehrung: P(D | +). Der Satz von Bayes rechnet das
eine ins andere um und nutzt dabei die **Prävalenz** P(D) als Ausgangspunkt (die A-priori-Wahrscheinlichkeit):

<Formula tex={String.raw`P(D \mid +) = \frac{P(+ \mid D)\,P(D)}{P(+ \mid D)\,P(D) + P(+ \mid \neg D)\,P(\neg D)}`} />

Mit natürlichen Häufigkeiten ist das einfach ein Verhältnis von Anzahlen: richtig Positive geteilt durch alle Positiven.
Für die Voreinstellungen ergibt sich 0,9 · 0,01 / (0,9 · 0,01 + 0,05 · 0,99) ≈ 15,4 %. Der Nenner ist der Anteil aller
Personen mit positivem Test – und ist die Erkrankung selten, stammt der Großteil davon aus der großen gesunden Gruppe,
selbst bei kleiner Falsch-positiv-Rate.

Dieselbe Logik liefert den negativen prädiktiven Wert: P(¬D | −) = Spezifität · P(¬D) / P(−).

## Fazit

Ein Testergebnis ist ein Indiz, kein Urteil: Wie stark es dich umstimmen sollte, hängt von der Grundrate ab. Wenn du
hörst „der Test ist zu 95 % genau“, frage nach, wie häufig die Erkrankung ist.
