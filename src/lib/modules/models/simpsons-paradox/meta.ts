import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: { en: "Simpson's paradox", de: 'Simpson-Paradoxon' },
	summary: {
		en: 'A variant can win in every segment and still lose overall when the segments get unequal shares of traffic.',
		de: 'Eine Variante kann in jedem Segment gewinnen und insgesamt trotzdem verlieren, wenn die Segmente ungleich viel Traffic bekommen.'
	},
	related: [
		'ab-testing/conversion-simulator',
		'inference/sampling-bias',
		'probability/conditional-probability'
	]
} satisfies ModuleMetaInput;
