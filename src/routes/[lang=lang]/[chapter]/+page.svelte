<script lang="ts">
	import PageMeta from '#lib/ui/PageMeta.svelte';
	import { t } from '#lib/i18n/index.ts';
	import { moduleHref } from '#lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
</script>

<PageMeta
	title={`${data.chapter.title[lang]} – StatLab101`}
	description={data.chapter.summary[lang]}
	{lang}
/>

<div class="wrap">
	<p class="eyebrow">{t(lang, 'nav.chapters')} {data.chapter.number}</p>
	<h1>{data.chapter.title[lang]}</h1>
	<p class="lead">{data.chapter.summary[lang]}</p>

	{#if data.modules.length}
		<ol class="list">
			{#each data.modules as m (m.slug)}
				<li>
					<a class="panel" href={moduleHref(lang, m.chapter, m.slug)}>
						<h2>{m.title[lang]}</h2>
						<p>{m.summary[lang]}</p>
					</a>
				</li>
			{/each}
		</ol>
	{:else}
		<p class="soon panel">{t(lang, 'chapter.comingSoon')}</p>
	{/if}
</div>

<style>
	.wrap {
		max-width: var(--content-width);
	}
	.eyebrow {
		color: var(--accent);
		font-weight: 700;
		font-size: 0.85rem;
		margin: 0;
	}
	h1 {
		margin: 0.25rem 0 0.5rem;
	}
	.lead {
		font-size: 1.1rem;
		color: var(--ink-2);
	}
	.list {
		list-style: none;
		padding: 0;
		display: grid;
		gap: 0.75rem;
	}
	.list a {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	.list a:hover {
		border-color: var(--accent);
	}
	h2 {
		font-size: 1.1rem;
		margin: 0 0 0.25rem;
	}
	.list p {
		margin: 0;
		color: var(--ink-2);
	}
	.soon {
		color: var(--muted);
	}
</style>
