<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Ein klassischer A/B-Test ist ein fester Plan: den Verkehr gleichmäßig aufteilen, bis zum Ende warten, dann
entscheiden. Zum Lernen ist das hervorragend, aber solange der Test läuft, sieht die Hälfte deiner Besucher die
schlechtere Variante. Jeder von ihnen ist eine Conversion, die du hättest haben können.

Ein **Multi-Armed Bandit** (benannt nach Spielautomaten, den „einarmigen Banditen“) versucht, gleichzeitig zu lernen
und zu verdienen. Er steht vor einem alten Zielkonflikt: **erkunden** (eine Variante zeigen, nur um herauszufinden,
wie gut sie ist) oder **ausnutzen** (die Variante zeigen, die gerade am besten aussieht). Zu viel Erkunden verschwendet
Besucher. Zu viel Ausnutzen kann dich auf eine Variante festlegen, die nur zufällig gut aussah.

**Thompson Sampling** löst das elegant. Für jede Variante führst du aus den bisherigen Conversions und
Nicht-Conversions eine Beta-Posterior. Für jeden neuen Besucher ziehst du aus jeder Posterior eine zufällige
Conversion-Rate und zeigst die Variante mit der höchsten Ziehung. Eine Variante, die wahrscheinlich die beste ist,
bekommt den größten Teil des Verkehrs. Eine noch unsichere bekommt aber weiter ihre Chance, weil ihre breite
Posterior manchmal eine hohe Ziehung liefert.

Unten laufen beide Strategien auf gleichartigem Verkehr. Drücke **Start** und sieh zu, wie der Bandit den Verkehr
verschiebt, während der A/B-Test bei der gleichen Aufteilung bleibt. Die Voreinstellungen sind realistisch: Die Raten
liegen dicht beieinander, und genau dann ist es schwierig.

<Simulation />

<TryThis>

- Drücke mit den Voreinstellungen **Start**. Welche Variante bevorzugt der Bandit, und wie schnell? Vergleiche am Ende
  die beiden Werte für **verlorene Conversions**. Wie viele Conversions hat der Bandit bei 10.000 Besuchern gespart?
- Vergrößere den Unterschied: A auf 3 %, B auf 6 %. Legt sich der Bandit schneller fest? Wie ändert sich die
  Ersparnis, und wie sieht die Posterior der schlechteren Variante bei beiden Strategien aus?
- Vergleiche im Posterior-Diagramm die gestrichelten und die durchgezogenen Kurven der schlechteren Varianten. Welche
  Strategie weiß mehr darüber, wie schlecht sie sind? Warum ist das wichtig, wenn du hinterher sagen willst „B schlägt
  A um etwa 0,6 Prozentpunkte“?
- Setze alle Raten gleich (zum Beispiel je 4 %). Es gibt nichts zu gewinnen. Wie wandert der Verkehrsanteil, und wie
  groß ist der Regret beider Strategien? Drücke ein paar Mal **Neuer Zufallslauf**: Legt sich der Bandit jemals auf
  einen Gewinner fest, den es gar nicht gibt?
- Nimm 4 Varianten und 50.000 Besucher. Mit mehr Varianten verschwendet die gleiche Aufteilung mehr Verkehr an
  Verlierer. Wächst der Vorteil des Banditen?

</TryThis>

## So funktionieren die Zahlen

Jede Variante k hat s<sub>k</sub> Conversions und f<sub>k</sub> Nicht-Conversions gesammelt. Mit einer flachen
Beta(1, 1)-Prior ist die Posterior ihrer Conversion-Rate

<Formula tex={String.raw`p_k \mid \text{Daten} \sim \text{Beta}(1 + s_k,\; 1 + f_k)`} />

Thompson Sampling zeigt Variante k genau mit der Wahrscheinlichkeit, dass k nach den bisherigen Daten die beste ist:

<Formula tex={String.raw`P(\text{zeige } k) = P\big(p_k = \max_j p_j \mid \text{Daten}\big)`} />

Es rechnet diese Zahl nicht aus. Es bekommt sie geschenkt, indem es pro Variante eine Rate zieht und die größte wählt.
Die Tabelle zeigt dieselbe Wahrscheinlichkeit als **P(beste)**, geschätzt aus 2.000 Ziehungen.

Um Strategien zu vergleichen, zählst du die Conversions, die du gegenüber der besten Variante verloren hast. Das ist
der **Regret**. Für Besucher t = 1, …, T, eine beste Rate p<sup>*</sup> und die dem Besucher t gezeigte Variante
k<sub>t</sub> gilt:

<Formula tex={String.raw`\text{Regret} = \sum_{t=1}^{T} \big(p^{*} - p_{k_t}\big)`} />

Das Diagramm zeigt diesen erwarteten Regret mit den wahren Raten, die du nur in einer Simulation kennst. Beim
A/B-Test wächst er geradlinig, weil der Verlierer seinen Anteil behält. Bei Thompson Sampling flacht er ab, weil der
Verkehr von den Verlierern wegwandert.

## Was du dafür bezahlst

Ein Bandit ist kein Geschenk.

- **Weniger Daten über die Verlierer.** Die selten gezeigten Varianten bleiben unsicher. Du weißt, welche wahrscheinlich
  die beste ist, aber nicht genau, _um wie viel_. Brauchst du eine saubere Schätzung des Effekts, etwa für eine
  Umsatzprognose, liefert ein A/B-Test eine deutlich engere Antwort.
- **Die Stichprobe ist nicht ausgewogen.** Weil der Verkehr von früheren Ergebnissen abhängt, verhalten sich einfache
  Werkzeuge wie der z-Test nicht mehr so, wie sie gedacht sind. Auch die beobachtete Rate kann verzerrt sein,
  besonders bei Varianten, die schlecht gestartet und dann aufgegeben wurden.
- **Zeitlich veränderliche Effekte.** Ändern sich die Raten im Wochen- oder Jahresverlauf, kann ein Bandit, der nicht
  mehr erkundet, beim Gewinner von gestern bleiben. Ein A/B-Test mit gleicher Aufteilung vergleicht alle Varianten
  an denselben Tagen.
- **Langsame Metriken.** Ein Bandit braucht das Ergebnis schnell, denn er lernt daraus. Kommt es erst nach Wochen
  (Kundenbindung, Rückgaben), steuert er mit alten Informationen.

Ein Bandit passt am besten, wenn der Test kurzlebig ist (eine Kampagne, eine Überschrift, ein Banner), wenn es viele
Varianten gibt und wenn dir die Conversions während des Tests wichtiger sind als eine genaue Effektgröße. Ein A/B-Test
passt, wenn du eine unverzerrte Schätzung und eine klare Entscheidung brauchst, wenn der Effekt vom Wochentag abhängt
oder wenn die Metrik langfristig ist.

Thompson Sampling ist nicht der einzige Ansatz. Die einfachste Alternative, **ε-greedy**, zeigt meistens die am
besten aussehende Variante und mit Wahrscheinlichkeit ε eine zufällige, erkundet also gröber.

**Fazit:** Ein Bandit tauscht Wissen gegen Conversions. Er verliert während des Tests weniger Conversions, weil er den
Verkehr auf die Variante lenkt, die am besten aussieht, lernt aber weniger über die anderen und gibt die saubere
gleiche Aufteilung auf, auf die einfache Tests angewiesen sind. Nimm ihn, wenn es vor allem zählt, die schlechtere
Variante zu vermeiden, und einen A/B-Test, wenn du eine unverzerrte Antwort brauchst.
