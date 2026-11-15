import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: { en: 'Sampling bias', de: 'Verzerrte Stichproben' },
	summary: {
		en: 'Ask only the people who are easy to reach and the answer is wrong – and a bigger sample just makes you more sure of it.',
		de: 'Befrage nur die, die leicht zu erreichen sind, und die Antwort stimmt nicht – eine größere Stichprobe macht dich nur sicherer, dass sie stimmt.'
	},
	related: [
		'inference/population-vs-sample',
		'models/simpsons-paradox',
		'ab-testing/sample-ratio-mismatch'
	]
} satisfies ModuleMetaInput;
