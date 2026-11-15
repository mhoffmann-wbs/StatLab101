import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 55,
	title: {
		en: 'Permutation test: shuffle the labels',
		de: 'Permutationstest: Gruppen neu mischen'
	},
	summary: {
		en: 'Drag the time-on-page values of two designs around, shuffle the A/B labels thousands of times and read the p-value straight off your own data.',
		de: 'Verschiebe die Verweildauern zweier Designs, mische die A/B-Zuordnung tausendfach neu und lies den p-Wert direkt aus deinen eigenen Daten ab.'
	},
	related: [
		'inference/hypothesis-testing',
		'ab-testing/p-value',
		'ab-testing/revenue-t-test',
		'inference/bootstrap'
	]
} satisfies ModuleMetaInput;
