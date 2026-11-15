import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: { en: 'Random variables and expected value', de: 'Zufallsvariablen und Erwartungswert' },
	summary: {
		en: 'Drag the probabilities of a die, a lottery ticket or your own distribution, find its balance point E[X] and watch the average of many rounds settle there.',
		de: 'Verschiebe die Wahrscheinlichkeiten eines Würfels, eines Lose oder deiner eigenen Verteilung, finde den Schwerpunkt E[X] und sieh, wie sich der Durchschnitt vieler Runden dort einpendelt.'
	},
	related: ['distributions/binomial', 'inference/law-of-large-numbers', 'descriptive/center']
} satisfies ModuleMetaInput;
