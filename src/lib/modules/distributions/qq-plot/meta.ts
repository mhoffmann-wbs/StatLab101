import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 35,
	title: { en: 'Q-Q plot: is it normal?', de: 'Q-Q-Plot: Ist das normalverteilt?' },
	summary: {
		en: 'Plot sorted data against normal quantiles: a straight line means normal, and every kind of deviation – skew, heavy tails, two peaks – bends it in its own way.',
		de: 'Trage sortierte Daten gegen Quantile der Normalverteilung auf: Eine Gerade heißt normalverteilt, und jede Abweichung – Schiefe, schwere Ränder, zwei Gipfel – verbiegt sie auf ihre eigene Art.'
	},
	related: ['distributions/normal', 'models/residual-analysis', 'ab-testing/revenue-t-test']
} satisfies ModuleMetaInput;
