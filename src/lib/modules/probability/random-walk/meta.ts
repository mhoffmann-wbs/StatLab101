import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: { en: "Random walks and the gambler's ruin", de: 'Irrfahrten und der Ruin des Spielers' },
	summary: {
		en: 'Bet €1 per round until you hit zero or your target, and see how a tiny house edge decides the outcome.',
		de: 'Setze pro Runde 1 €, bis du bei null oder bei deinem Ziel ankommst, und sieh, wie ein winziger Vorteil der Bank das Ergebnis entscheidet.'
	},
	related: [
		'inference/law-of-large-numbers',
		'distributions/random-variables',
		'probability/basic-probability',
		'distributions/binomial'
	]
} satisfies ModuleMetaInput;
