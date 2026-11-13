<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Du kannst selten alle fragen. Also fragst du einige und schließt daraus auf alle: Die **Grundgesamtheit** sind alle, die dich interessieren, die **Stichprobe** sind die wenigen, die du tatsächlich gemessen hast. Eine Zahl, die die Grundgesamtheit beschreibt (ein **Parameter**, etwa der Mittelwert μ), ist fest, aber meist unbekannt. Dieselbe Zahl aus einer Stichprobe berechnet (eine **Statistik**, etwa der Stichprobenmittelwert x̄) kennst du, aber sie ändert sich mit jeder neuen Stichprobe.

Hier ist die Grundgesamtheit eine Stadt mit 5.000 Pendlern und ihrer Pendelzeit pro Fahrt. Die meisten pendeln kurz, einige sehr lange – die Verteilung ist rechtsschief.

<Simulation />

<TryThis>

- Stelle n = 10 ein und ziehe zehnmal eine Stichprobe. Wie weit springt x̄ um μ herum? Schau in die Tabelle: Liegt s nahe bei σ?
- Drücke bei n = 10 auf **100 Stichproben ziehen** und merke dir die Standardabweichung der gesammelten Mittelwerte. Stelle dann n = 100 ein (das löscht die Sammlung) und ziehe wieder 100. Um wie viel schmaler ist die Streuung?
- Vergleiche diese Streuung mit dem Standardfehler σ / √n daneben. Vervierfachst du n, sollte sie sich ungefähr halbieren.
- Schau auf die Zeile Median. Der Median der Grundgesamtheit liegt wegen des langen rechten Ausläufers unter μ, der Stichprobenmedian schätzt also den Median, nicht μ. Welche der beiden Kennzahlen ist eine Statistik für μ?
- Ziehe ein paar Stichproben mit n = 5 und vergleiche s mit σ. Die Streuung einer winzigen Stichprobe wird meist unterschätzt – deshalb teilt s durch n − 1 statt durch n (siehe unten).

</TryThis>

## Parameter, Statistiken und der Standardfehler

Stichprobenmittelwert und Stichprobenstandardabweichung sind

<Formula tex={String.raw`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i, \qquad s = \sqrt{\frac{1}{n-1}\sum_{i=1}^{n} (x_i - \bar{x})^2}`} />

Die Stichprobe ist um x̄ zentriert und nicht um das unbekannte μ, ihre Werte liegen also etwas näher an x̄ als an μ. Die Division durch n − 1 statt n gleicht das aus: s² liegt dann im Mittel richtig (ein erwartungstreuer Schätzer für σ²). s selbst fällt im Mittel immer noch etwas zu klein aus, aber nur bei sehr kleinem n merklich.

Wie stark x̄ von Stichprobe zu Stichprobe schwankt, beschreibt der Standardfehler:

<Formula tex={String.raw`\text{SE}(\bar{x}) = \frac{\sigma}{\sqrt{n}}`} />

Die Stichprobe wird hier mit Zurücklegen gezogen, deshalb gilt die Formel exakt. In der Praxis ist σ unbekannt, und du schätzt den Standardfehler mit s / √n.

## Fazit

μ und σ sind fest; x̄ und s sind zufällig, weil sie davon abhängen, wer in die Stichprobe gekommen ist. Der typische Fehler von x̄ schrumpft mit √n: Um ihn zu halbieren, brauchst du viermal so viele Personen.
