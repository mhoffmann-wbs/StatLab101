import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: { en: 'Population and sample', de: 'Grundgesamtheit und Stichprobe' },
	summary: {
		en: 'Draw samples from a town of commuters and see how a sample statistic wobbles around the fixed population parameter.',
		de: 'Ziehe Stichproben aus einer Stadt voller Pendler und sieh, wie eine Stichprobenkennzahl um den festen Wert der Grundgesamtheit schwankt.'
	},
	related: [
		'inference/sampling-bias',
		'distributions/central-limit-theorem',
		'inference/confidence-intervals'
	]
} satisfies ModuleMetaInput;
