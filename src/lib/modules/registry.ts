import type { Component } from 'svelte';
import type { Lang, Localized } from '#lib/i18n/langs.ts';
import { chapters, type Chapter } from './chapters';

/** What each `modules/<chapter>/<slug>/meta.ts` exports as default. */
export interface ModuleMetaInput {
	/** Position within the chapter (ascending). */
	order: number;
	title: Localized;
	summary: Localized;
}

export interface ModuleMeta extends ModuleMetaInput {
	chapter: string;
	slug: string;
}

const metaFiles = import.meta.glob<ModuleMetaInput>('./*/*/meta.ts', {
	eager: true,
	import: 'default'
});
const contentFiles = import.meta.glob<Component>('./*/*/content.*.md', { import: 'default' });

export const modules: ModuleMeta[] = Object.entries(metaFiles)
	.map(([path, meta]) => {
		const [, chapter, slug] = path.split('/');
		if (!chapters.some((c) => c.id === chapter)) {
			throw new Error(`Module ${path} is in unknown chapter "${chapter}" (see chapters.ts)`);
		}
		return { ...meta, chapter, slug };
	})
	.sort((a, b) => a.order - b.order);

export function modulesOf(chapter: string): ModuleMeta[] {
	return modules.filter((m) => m.chapter === chapter);
}

export function getChapter(id: string): Chapter | undefined {
	return chapters.find((c) => c.id === id);
}

export function getModule(chapter: string, slug: string): ModuleMeta | undefined {
	return modules.find((m) => m.chapter === chapter && m.slug === slug);
}

/** Modules in reading order across all chapters, for previous/next links. */
export const readingOrder: ModuleMeta[] = chapters.flatMap((c) => modulesOf(c.id));

export async function loadContent(m: ModuleMeta, lang: Lang): Promise<Component> {
	const loader = contentFiles[`./${m.chapter}/${m.slug}/content.${lang}.md`];
	if (!loader) throw new Error(`Missing content.${lang}.md for ${m.chapter}/${m.slug}`);
	return loader();
}
