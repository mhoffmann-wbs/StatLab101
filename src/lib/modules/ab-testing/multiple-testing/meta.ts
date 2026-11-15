import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 70,
	title: { en: 'Many metrics, false winners', de: 'Viele Metriken, falsche Gewinner' },
	summary: {
		en: 'Check 20 metrics at once and one is bound to light up. Compare no correction, Bonferroni, Holm and Benjamini–Hochberg on false winners and lost power.',
		de: 'Prüfe 20 Metriken gleichzeitig, und eine leuchtet fast sicher auf. Vergleiche keine Korrektur, Bonferroni, Holm und Benjamini–Hochberg bei falschen Gewinnern und verlorener Power.'
	},
	related: [
		'ab-testing/peeking',
		'ab-testing/multiple-variants',
		'inference/errors-and-power',
		'inference/small-numbers'
	]
} satisfies ModuleMetaInput;
