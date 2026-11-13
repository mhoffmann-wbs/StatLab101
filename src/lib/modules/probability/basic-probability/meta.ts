import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: { en: 'Probability with dice', de: 'Wahrscheinlichkeit mit Würfeln' },
	summary: {
		en: 'Count favourable outcomes for two dice and watch relative frequencies approach the probability.',
		de: 'Zähle bei zwei Würfeln die günstigen Ergebnisse und beobachte, wie sich die relative Häufigkeit der Wahrscheinlichkeit annähert.'
	},
	related: [
		'inference/law-of-large-numbers',
		'probability/combinatorics',
		'distributions/central-limit-theorem'
	]
} satisfies ModuleMetaInput;
