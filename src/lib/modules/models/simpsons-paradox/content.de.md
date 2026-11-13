<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Eine Änderung an einer Website wird getestet, aber nicht sauber randomisiert: Version **B** bekommen vor allem
Mobil-Nutzer zu sehen, Version **A** vor allem Desktop-Nutzer. Desktop-Besucher kaufen generell deutlich öfter als
Mobil-Besucher. Das Ergebnis kann absurd sein: B schlägt A in _beiden_ Segmenten, und trotzdem sieht A besser aus,
sobald du alle Besucher zusammenwirfst. Schuld ist die Mischung der Besucher, nicht die Versionen.

<Simulation />

<TryThis>

- Schau dir die Standardwerte an. Wer gewinnt in der Tabelle am Desktop, wer mobil? Wer gewinnt in der Zeile „Alle
  Besucher“? Lies die gewichteten Summen unter dem Diagramm, um zu sehen, woher die niedrige Gesamtrate von B kommt.
- Drücke **Sauber randomisieren**. Beide Varianten bekommen jetzt gleich viele Desktop-Besucher. Was passiert mit den
  Gesamtraten und mit der Umkehr?
- Starte bei den Standardwerten und erhöhe den Desktop-Anteil von B Schritt für Schritt. Bei welchem Anteil springt
  der Gesamtsieger von A auf B?
- Mach B in beiden Segmenten _schlechter_ als A (zum Beispiel Desktop 9 % und Mobil 2 % für B, mit A bei 10 % und
  3 %). Findest du Traffic-Anteile, bei denen B insgesamt trotzdem gewinnt?
- Warum schützt die zufällige Zuteilung der Besucher auf A und B einen A/B-Test davor? Schau dir die Anteile an,
  nachdem du **Sauber randomisieren** gedrückt hast.
- Wechsle zum Beispiel **Trendumkehr im Streudiagramm**. Wohin zeigt bei den Standardwerten die Gerade jeder
  Gruppe und wohin die gestrichelte gepoolte Gerade? Ziehe jetzt **Wie weit die Gruppen auseinanderliegen** auf
  0 %. Was passiert mit der gepoolten Steigung, und wo bleibt die Umkehr?
- Vergleiche bei 100 % **Gepoolt** mit **Gepoolt, bereinigt um die Gruppe**. Welche der beiden liegt nahe an den
  Steigungen innerhalb der Gruppen? Drücke ein paar Mal **Neuer Zufallslauf**: Bleiben die Vorzeichen gleich, und wie
  stark schwanken die Zahlen?

</TryThis>

## Die Gesamtrate ist ein gewichteter Mittelwert

Die Gesamt-Conversion-Rate einer Variante ist der Mittelwert ihrer Segmentraten, gewichtet danach, wie groß der
Anteil jedes Segments an ihrem Traffic ist. Mit einem Desktop-Anteil _w_ für diese
Variante gilt:

<Formula tex={String.raw`\hat p = w \cdot \hat p_{\text{Desktop}} + (1 - w) \cdot \hat p_{\text{Mobil}}`} />

Jede Variante hat ihr eigenes Gewicht. Bei den Standardwerten hat A _w_ = 80 % und B _w_ = 20 %:

<Formula tex={String.raw`\hat p_A = 0{,}8 \cdot 10\,\% + 0{,}2 \cdot 3\,\% = 8{,}6\,\%, \qquad \hat p_B = 0{,}2 \cdot 11\,\% + 0{,}8 \cdot 4\,\% = 5{,}4\,\%`} />

B ist also in jedem Segment besser, aber die meisten B-Besucher stammen aus dem Segment, das schlecht konvertiert,
und das zieht den Durchschnitt nach unten. Der Gesamtvergleich passt nur, wenn beide Varianten dieselben Gewichte
haben. Randomisierung erreicht das im Schnitt: Jeder Besucher sieht mit gleicher Wahrscheinlichkeit A oder B, also
enthalten beide Gruppen ungefähr gleich viele Desktop-Nutzer.

## Ein zweites Beispiel: Umkehr im Streudiagramm

Derselbe Effekt tritt auch bei einer stetigen Variable auf. Im Streudiagramm-Beispiel ist jeder Punkt ein Produkt, und
die drei Gruppen sind Produktkategorien. Innerhalb einer Kategorie verkaufen sich teurere Produkte etwas besser (im
Modell hinter den Daten steigt der Absatz um etwa 0,8 Stück pro Woche je zusätzlichem €1). Zwischen den Kategorien
kehrt sich das Muster um: Die günstige Kategorie verkauft die meisten Stück, die Premium-Kategorie die wenigsten.
Eine einzige Gerade durch alle Punkte vermischt beides und ergibt eine negative Steigung (bei den Standarddaten etwa
−0,9).

Die Kategorie ist ein Störfaktor: Sie beeinflusst Preis und Absatz gleichzeitig. Nimmst du sie als Variable ins Modell
auf (`y ~ x + C(group)` im Python-Snippet), wird die Steigung für den Preis nur noch aus Vergleichen innerhalb der
Kategorien geschätzt und ist wieder positiv, nahe an den Steigungen innerhalb der Gruppen (hier etwa +0,7). Setzt du
den Abstand auf 0, verschwindet die Störung, und gepoolte und gruppeninterne Steigungen stimmen überein. Ob die
gepoolte oder die bereinigte Steigung die richtige ist, hängt von der Fragestellung und der Kausalannahme ab, nicht
allein von den Daten.

**Fazit:** Vergleiche Gleiches mit Gleichem. Unterscheiden sich die Gruppen in ihrer Mischung, vergleiche innerhalb
der Segmente oder randomisiere sauber. Ein versteckter Faktor, der an die Gruppe gekoppelt ist (ein Störfaktor,
hier das Gerät), kann einen Trend sogar umkehren.
