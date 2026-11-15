import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 45,
	title: {
		en: 'The bootstrap: resampling your sample',
		de: 'Bootstrap: die eigene Stichprobe neu ziehen'
	},
	summary: {
		en: 'Draw new samples from your one sample and watch how a median or percentile wobbles – no formula needed.',
		de: 'Ziehe aus deiner einen Stichprobe immer wieder neu und sieh, wie Median oder Perzentil schwanken – ganz ohne Formel.'
	},
	related: [
		'inference/confidence-intervals',
		'inference/central-limit-theorem',
		'descriptive/quantiles',
		'inference/permutation-test'
	]
} satisfies ModuleMetaInput;
