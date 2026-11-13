import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: {
		en: 'Conditional probability and independence',
		de: 'Bedingte Wahrscheinlichkeit und Unabhängigkeit'
	},
	summary: {
		en: 'Zoom into one row or column of a table to see what “given that” means, why P(A | B) and P(B | A) differ, and when two events are independent.',
		de: 'Zoome in eine Zeile oder Spalte einer Tabelle, um zu sehen, was „unter der Bedingung“ heißt, warum P(A | B) und P(B | A) verschieden sind und wann zwei Ereignisse unabhängig sind.'
	},
	related: ['probability/bayes', 'models/simpsons-paradox']
} satisfies ModuleMetaInput;
