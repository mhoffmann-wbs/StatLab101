import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 33,
	title: { en: 'Seeing a distribution', de: 'Verteilungen sichtbar machen' },
	summary: {
		en: 'Change bin width and bandwidth, then compare strip plot, box plot, violin and ECDF – and find the two peaks a box plot hides.',
		de: 'Verändere Klassenbreite und Bandbreite, vergleiche Streifendiagramm, Boxplot, Violinplot und ECDF – und finde die zwei Gipfel, die ein Boxplot verschweigt.'
	},
	related: ['descriptive/quantiles', 'descriptive/distribution-explorer', 'descriptive/outliers']
} satisfies ModuleMetaInput;
