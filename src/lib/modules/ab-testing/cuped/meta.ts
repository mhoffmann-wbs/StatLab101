import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 55,
	title: {
		en: 'Less noise with pre-test data (CUPED)',
		de: 'Weniger Rauschen mit Vorher-Daten (CUPED)'
	},
	summary: {
		en: 'Use what users did before the experiment to subtract the predictable part of their behaviour – the same effect, a narrower interval, fewer users needed.',
		de: 'Nutze, was Nutzer vor dem Experiment getan haben, um den vorhersagbaren Teil ihres Verhaltens abzuziehen – derselbe Effekt, ein engeres Intervall, weniger nötige Nutzer.'
	},
	related: [
		'ab-testing/revenue-t-test',
		'ab-testing/sample-size',
		'models/linear-regression',
		'models/correlation'
	]
} satisfies ModuleMetaInput;
