import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: { en: 'Confidence intervals', de: 'Konfidenzintervalle' },
	summary: {
		en: 'Draw sample after sample and see what “95 % confidence” really promises.',
		de: 'Ziehe Stichprobe um Stichprobe und sieh, was „95 % Konfidenz“ wirklich verspricht.'
	},
	related: [
		'inference/hypothesis-testing',
		'ab-testing/conversion-simulator',
		'inference/bootstrap',
		'inference/small-numbers'
	]
} satisfies ModuleMetaInput;
