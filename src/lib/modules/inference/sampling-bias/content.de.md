<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Du willst wissen, wie hoch das durchschnittliche monatliche Nettoeinkommen in einer Stadt ist, und fragst Leute –
aber vor allem die, die leicht zu erreichen sind: Studierende auf dem Campus oder alle, die bei einer
Online-Umfrage mitmachen. Diese Gruppe ist kein verkleinertes Abbild der Stadt. Unten kannst du an einer Stadt mit
10.000 Erwachsenen in vier Gruppen sehen, was das mit deiner Schätzung macht.

<Simulation />

Das Beispiel **Survivorship Bias** (Überlebensirrtum) erzählt eine andere Geschichte: Du kannst nur untersuchen, was
durchgekommen ist. Im Zweiten Weltkrieg sah sich der Statistiker Abraham Wald Bomber an, die von Einsätzen
zurückgekehrt waren, mit vielen Einschusslöchern an Rumpf und Flügeln. Naheliegend wäre, dort Panzerung anzubringen, wo
die Löcher sind. Wald erkannte den Haken: Flugzeuge mit Treffern im Triebwerk oder Cockpit kamen nie zurück, die
zurückgekehrten Maschinen konnten diese Löcher also gar nicht zeigen. Dieselbe Falle steckt in modernen Ratschlägen, die
nur auf erfolgreichen Startups, überlebenden Apps oder Kunden beruhen, die nicht gekündigt haben.

<TryThis>

- Lass die **Zufallsstichprobe** bei n = 100 und zieh 200 Stichproben. Vergleiche die orange Linie (Durchschnitt der
  Schätzungen) mit der gestrichelten Linie (wahrer Mittelwert μ). Wie groß ist die Verzerrung?
- Wechsle zur **Umfrage auf dem Campus** bei n = 100 und zieh wieder 200 Stichproben. Schau auf die Balken: Welche
  Gruppe füllt den größten Teil der Stichprobe, und in welche Richtung wandert die Schätzung?
- Stell jetzt für die Campus-Umfrage n = 2.000 ein und zieh noch einmal 200 Stichproben. Wird die Verzerrung kleiner?
  Was wird stattdessen kleiner?
- Probiere die **Online-Umfrage** aus und sieh dir die Tabelle an: Welche Gruppen sind im Vergleich zur Bevölkerung
  über-, welche unterrepräsentiert?
- Eine echte Zufallsstichprobe ist in der Praxis schwer zu bekommen: Du bräuchtest eine Liste aller Personen, und
  jede ausgewählte Person müsste auch antworten. Warum ist das schwieriger, als es klingt?
- Lass bei **Survivorship Bias** „Nur zurückgekehrte“ eingestellt und sieh dir Flugzeug und Karten an. Wo würdest du
  Panzerung anbringen? Wechsle dann zu „Alle, auch abgeschossene“: Wo waren die fehlenden Löcher?
- Stell die Tödlichkeit eines Treffers in Triebwerk oder Cockpit auf das Minimum (5 %) und erhöhe sie schrittweise. Wie
  verändern sich die Balken der zurückgekehrten Flugzeuge, und was passiert mit den Balken für alle Flugzeuge?

</TryThis>

## Verzerrung, Varianz und was n ausrichten kann

Jeder Stichprobenmittelwert ist eine Schätzung des wahren Mittelwerts
μ. Die **Verzerrung** (Bias) eines Auswahlverfahrens ist, wie weit die Schätzungen im
Durchschnitt danebenliegen:

<Formula tex={String.raw`\text{Bias} = \mathrm{E}[\bar x] - \mu`} />

Der typische Gesamtfehler verbindet Verzerrung und die zufällige Streuung der Schätzungen (die Varianz) im
**mittleren quadratischen Fehler**:

<Formula tex={String.raw`\text{MSE} = \mathrm{E}\big[(\bar x - \mu)^2\big] = \text{Bias}^2 + \operatorname{Var}(\bar x)`} />

Eine größere Stichprobe verkleinert den Varianzanteil (etwa wie 1/n), der Bias-Anteil hängt dagegen gar nicht von n ab.
Bei einer Zufallsstichprobe ist die Verzerrung null, mehr Daten helfen also. Bei einem verzerrten Verfahren bekommst du
mit größerem n nur eine engere Ansammlung von Schätzungen um den falschen Wert.

## Fazit

Mehr Daten können nicht reparieren, wie die Daten erhoben wurden. Deshalb werden Besucher bei A/B-Tests zufällig A oder B
zugewiesen: Die zufällige Zuweisung hält beide Gruppen vergleichbar, sodass ein Unterschied nicht bloß daran liegt, wer
in welcher Gruppe gelandet ist.
