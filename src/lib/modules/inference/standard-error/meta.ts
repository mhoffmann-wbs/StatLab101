import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 37,
	title: {
		en: 'Standard deviation vs standard error',
		de: 'Standardabweichung vs. Standardfehler'
	},
	summary: {
		en: 'Pizza delivery times: the standard deviation describes single deliveries and stays put, the standard error describes the sample mean and shrinks with n.',
		de: 'Lieferzeiten eines Pizzadienstes: Die Standardabweichung beschreibt einzelne Lieferungen und bleibt gleich, der Standardfehler beschreibt den Stichprobenmittelwert und schrumpft mit n.'
	},
	related: [
		'inference/central-limit-theorem',
		'inference/confidence-intervals',
		'descriptive/spread',
		'inference/population-vs-sample'
	]
} satisfies ModuleMetaInput;
