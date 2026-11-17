import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 57,
	title: {
		en: "Ratio metrics: when sessions aren't independent",
		de: 'Verhältnis-Metriken: wenn Sitzungen nicht unabhängig sind'
	},
	summary: {
		en: 'You randomise users but count clicks per session. Treat sessions as independent and A/A tests "win" far too often – the delta method fixes the standard error.',
		de: 'Du randomisierst Nutzer, zählst aber Klicks pro Sitzung. Behandelst du Sitzungen als unabhängig, „gewinnen“ A/A-Tests viel zu oft – die Delta-Methode korrigiert den Standardfehler.'
	},
	related: [
		'ab-testing/conversion-simulator',
		'ab-testing/peeking',
		'inference/bootstrap',
		'ab-testing/revenue-t-test'
	]
} satisfies ModuleMetaInput;
