import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 65,
	title: {
		en: 'Sample ratio mismatch: is the split fair?',
		de: 'Sample Ratio Mismatch: Ist die Aufteilung fair?'
	},
	summary: {
		en: 'Planned 50/50, but the counts say 50,700 vs 49,300. Chance or a bug? Test the split with a chi-square test and see how lost visitors create false winners.',
		de: 'Geplant 50/50, aber die Zahlen sagen 50.700 zu 49.300. Zufall oder Bug? Teste die Aufteilung mit einem Chi-Quadrat-Test und sieh, wie verlorene Besucher falsche Gewinner erzeugen.'
	},
	related: [
		'ab-testing/multiple-variants',
		'ab-testing/conversion-simulator',
		'inference/sampling-bias'
	]
} satisfies ModuleMetaInput;
