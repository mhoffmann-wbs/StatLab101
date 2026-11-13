import { error } from '@sveltejs/kit';
import { langs } from '#lib/i18n/langs.ts';
import { chapters } from '#lib/modules/chapters.ts';
import { getChapter, modulesOf } from '#lib/modules/registry.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () =>
	langs.flatMap((lang) => chapters.map((c) => ({ lang, chapter: c.id })));

export const load: PageLoad = ({ params }) => {
	const chapter = getChapter(params.chapter);
	if (!chapter) error(404);
	return { chapter, modules: modulesOf(chapter.id) };
};
