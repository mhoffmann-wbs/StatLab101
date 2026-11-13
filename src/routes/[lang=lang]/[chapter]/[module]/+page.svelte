<script lang="ts">
	import { t } from '#lib/i18n/index.ts';
	import { chapterHref, moduleHref } from '#lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const Content = $derived(data.Content);
</script>

<svelte:head>
	<title>{data.meta.title[lang]} – StatLab101</title>
	<meta name="description" content={data.meta.summary[lang]} />
</svelte:head>

<article>
	<a class="eyebrow" href={chapterHref(lang, data.chapter.id)}>
		{data.chapter.number} · {data.chapter.title[lang]}
	</a>
	<h1>{data.meta.title[lang]}</h1>

	<h2 class="visually-hidden">{t(lang, 'module.content')}</h2>
	<div class="content">
		<Content />
	</div>

	<nav class="pager">
		{#if data.prev}
			<a href={moduleHref(lang, data.prev.chapter, data.prev.slug)}>
				<small>← {t(lang, 'nav.prev')}</small>{data.prev.title[lang]}
			</a>
		{/if}
		{#if data.next}
			<a class="next" href={moduleHref(lang, data.next.chapter, data.next.slug)}>
				<small>{t(lang, 'nav.next')} →</small>{data.next.title[lang]}
			</a>
		{/if}
	</nav>
</article>

<style>
	article {
		max-width: var(--content-width);
	}
	.eyebrow {
		color: var(--accent);
		font-weight: 700;
		font-size: 0.85rem;
		text-decoration: none;
	}
	h1 {
		margin: 0.25rem 0 1rem;
		font-size: clamp(1.6rem, 3.5vw, 2.2rem);
	}
	.content :global(p) {
		font-size: 1.05rem;
	}
	.content :global(h2) {
		margin-top: 2rem;
	}
	.pager {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 3rem;
		border-top: 1px solid var(--border);
		padding-top: 1.25rem;
	}
	.pager a {
		display: flex;
		flex-direction: column;
		text-decoration: none;
		font-weight: 600;
	}
	.pager small {
		color: var(--muted);
		font-weight: 400;
	}
	.pager .next {
		margin-left: auto;
		text-align: right;
	}
</style>
