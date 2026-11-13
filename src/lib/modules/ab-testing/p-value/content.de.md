<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Im A/B-Test-Simulator sind p-Werte aufgetaucht und wieder verschwunden. Doch was bedeuten sie eigentlich? Stell dir
vor, A und B wären **identisch**. Allein der Zufall würde die beobachteten Raten trotzdem ein wenig auseinandertreiben –
mal zugunsten von B, mal zugunsten von A. Der **p-Wert** ist der Anteil solcher „Es passiert nichts“-Experimente, in
denen der Unterschied **mindestens so groß** ausfällt wie der, den du beobachtet hast.

Die Kurve unten zeigt, wie sich der Unterschied verhält, wenn A und B identisch sind (die _Nullverteilung_). Stelle den
beobachteten Unterschied ein und lass dann den Computer Tausende A/A-Tests durchführen – verhält sich der Zufall
wirklich so?

<Simulation />

<TryThis>

- Verschiebe den beobachteten Unterschied, bis der p-Wert etwa 5 % beträgt. Wo liegt die Linie im Vergleich zum
  gestrichelten kritischen Wert? Was ändert sich bei α = 0,01?
- Lass den beobachteten Unterschied bei +0,8 Pp. und verdopple die Nutzer pro Gruppe. Warum wird die Kurve schmaler und
  warum sinkt der p-Wert?
- Wechsle zu **B besser als A**. Der p-Wert halbiert sich bei positivem Unterschied – welche Fläche ist
  verschwunden? Stelle danach einen negativen Unterschied ein und beobachte, was passiert.
- Drücke ein paar Mal auf **1.000 A/A-Tests simulieren**. Wie nah kommt der simulierte Anteil dem berechneten p-Wert?
  Ändere den beobachteten Unterschied – die Simulationen bleiben, nur die Markierung ändert sich. Warum?
- Setze den beobachteten Unterschied auf 0,0 Pp. Wie groß ist der p-Wert und was sagt dir das?

</TryThis>

## So wird der p-Wert berechnet

Konvertieren beide Gruppen mit derselben Rate p, ist die beobachtete Differenz der Raten ungefähr normalverteilt um 0
mit dem Standardfehler

<Formula tex={String.raw`\mathrm{SE}_0 = \sqrt{\frac{2\,p\,(1-p)}{n}}`} />

Deinen beobachteten Unterschied drückst du in Einheiten dieses Standardfehlers aus:

<Formula tex={String.raw`z = \frac{\hat p_B - \hat p_A}{\mathrm{SE}_0}`} />

Der p-Wert ist die Fläche unter der Nullverteilung jenseits von z. Zweiseitig zählen beide Enden, bei „B besser als A“
nur das rechte:

<Formula tex={String.raw`p_{\text{zweiseitig}} = 2\,\bigl(1 - \Phi(|z|)\bigr), \qquad p_{\text{einseitig}} = 1 - \Phi(z)`} />

Das Ergebnis heißt signifikant, wenn p unter dem Signifikanzniveau α liegt – wenn der beobachtete Unterschied also im
Ablehnungsbereich jenseits des kritischen Werts liegt.

Ein kleiner p-Wert bedeutet: _Dieses Ergebnis wäre überraschend, wenn es keinen Unterschied gäbe._ Er ist **nicht** die
Wahrscheinlichkeit, dass B nicht besser ist als A, und er verrät nichts darüber, wie groß oder wie wichtig der Effekt
ist. Mit genug Nutzern wird schon ein winziger Unterschied signifikant.
