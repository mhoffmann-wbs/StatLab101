import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 58,
	title: {
		en: 'Rank tests: when one outlier flips the t-test',
		de: 'Rangtests: wenn ein Ausreißer den t-Test kippt'
	},
	summary: {
		en: 'Drag task times of two designs around, add one distracted user and watch the t-test lose its verdict while the Mann–Whitney rank test barely notices.',
		de: 'Verschiebe die Bearbeitungszeiten zweier Designs, füge einen abgelenkten Nutzer hinzu und sieh zu, wie der t-Test sein Urteil verliert, während der Mann-Whitney-Rangtest kaum reagiert.'
	},
	related: [
		'inference/permutation-test',
		'ab-testing/revenue-t-test',
		'descriptive/outliers',
		'inference/effect-size'
	]
} satisfies ModuleMetaInput;
