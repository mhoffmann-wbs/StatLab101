import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 32,
	title: {
		en: 'The t-distribution: why small samples need wider intervals',
		de: 'Die t-Verteilung: warum kleine Stichproben breitere Intervalle brauchen'
	},
	summary: {
		en: 'Standardise sample means with the estimated standard deviation and watch the tails get heavier for small samples. See why the critical value is 2.26 instead of 1.96 at n = 10.',
		de: 'Standardisiere Stichprobenmittel mit der geschätzten Standardabweichung und sieh, wie die Ränder bei kleinen Stichproben schwerer werden. Warum der kritische Wert bei n = 10 bei 2,26 statt 1,96 liegt.'
	},
	related: [
		'distributions/normal',
		'inference/confidence-intervals',
		'inference/hypothesis-testing',
		'ab-testing/revenue-t-test'
	]
} satisfies ModuleMetaInput;
