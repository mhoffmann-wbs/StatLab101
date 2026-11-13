import { resolve } from '$app/paths';
import type { Lang } from '#lib/i18n/langs.ts';
import { langs } from '#lib/i18n/langs.ts';

// All internal links go through these helpers so the GitHub Pages base path and
// the trailing slash (trailingSlash = 'always') are applied consistently.

export function homeHref(lang: Lang): string {
	return resolve('/[lang=lang]', { lang }) + '/';
}

export function chapterHref(lang: Lang, chapter: string): string {
	return resolve('/[lang=lang]/[chapter]', { lang, chapter }) + '/';
}

export function moduleHref(lang: Lang, chapter: string, module: string): string {
	return resolve('/[lang=lang]/[chapter]/[module]', { lang, chapter, module }) + '/';
}

/** The same page in another language. */
export function switchLangHref(pathname: string, lang: Lang): string {
	const base = resolve('/').replace(/\/$/, '');
	const rest = pathname.slice(base.length);
	const pattern = new RegExp(`^/(${langs.join('|')})(?=/|$)`);
	return base + (pattern.test(rest) ? rest.replace(pattern, `/${lang}`) : `/${lang}/`);
}
