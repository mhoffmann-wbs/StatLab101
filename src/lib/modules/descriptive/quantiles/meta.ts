import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: { en: 'Quantiles and percentiles', de: 'Quantile und Perzentile' },
	summary: {
		en: 'Slide a percentile through 200 page load times, read off quartiles and the IQR, and see why p90 and p99 tell you more than the average.',
		de: 'Schiebe ein Perzentil durch 200 Ladezeiten, lies Quartile und Quartilsabstand ab und sieh, warum p90 und p99 mehr verraten als der Durchschnitt.'
	},
	related: ['descriptive/outliers', 'distributions/normal', 'distributions/distribution-explorer']
} satisfies ModuleMetaInput;
