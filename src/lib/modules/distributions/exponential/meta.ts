import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 45,
	title: {
		en: 'The exponential distribution: waiting times',
		de: 'Die Exponentialverteilung: Wartezeiten'
	},
	summary: {
		en: 'Look at the gaps between random arrivals: most are short, a few are long, and the wait never "remembers" how long you have already waited.',
		de: 'Betrachte die Abstände zwischen zufälligen Ankünften: Die meisten sind kurz, wenige lang, und die Wartezeit "erinnert" sich nicht daran, wie lange du schon wartest.'
	},
	related: ['distributions/poisson', 'distributions/qq-plot', 'descriptive/distribution-explorer']
} satisfies ModuleMetaInput;
