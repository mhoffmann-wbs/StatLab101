import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 60,
	title: { en: 'Type I & II errors and power', de: 'Fehler 1. und 2. Art und Power' },
	summary: {
		en: 'Every test can be wrong in two ways. See α, β and power as areas under two sampling distributions and watch how they trade off.',
		de: 'Jeder Test kann auf zwei Arten danebenliegen. Sieh α, β und Power als Flächen unter zwei Stichprobenverteilungen und beobachte, wie sie sich gegeneinander verschieben.'
	},
	related: [
		'ab-testing/sample-size',
		'inference/hypothesis-testing',
		'probability/bayes',
		'inference/effect-size'
	]
} satisfies ModuleMetaInput;
