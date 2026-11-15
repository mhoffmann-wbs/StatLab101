import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 42,
	title: {
		en: 'Small numbers, extreme rates: the funnel plot',
		de: 'Kleine Zahlen, extreme Raten: der Funnel-Plot'
	},
	summary: {
		en: 'Rank 80 equally good landing pages by conversion rate and watch the smallest ones take both the top and the bottom. A funnel plot shows which rates are really surprising.',
		de: 'Sortiere 80 gleich gute Landingpages nach Conversion-Rate und sieh zu, wie die kleinsten sowohl oben als auch unten landen. Ein Funnel-Plot zeigt, welche Raten wirklich überraschen.'
	},
	related: [
		'inference/law-of-large-numbers',
		'inference/confidence-intervals',
		'ab-testing/multiple-testing',
		'models/regression-to-the-mean'
	]
} satisfies ModuleMetaInput;
