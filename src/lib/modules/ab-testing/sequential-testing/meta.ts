import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 45,
	title: {
		en: 'Peeking done right: sequential tests',
		de: 'Richtig zwischendurch schauen: sequenzielle Tests'
	},
	summary: {
		en: 'Plan your looks in advance and use stricter boundaries – the false-positive rate stays at 5 %, and real winners often stop early.',
		de: 'Plane deine Blicke im Voraus und nutze strengere Grenzen – die Rate falscher Gewinner bleibt bei 5 %, und echte Gewinner stoppen oft früher.'
	},
	related: [
		'ab-testing/peeking',
		'ab-testing/sample-size',
		'inference/errors-and-power',
		'ab-testing/bayesian-ab'
	]
} satisfies ModuleMetaInput;
