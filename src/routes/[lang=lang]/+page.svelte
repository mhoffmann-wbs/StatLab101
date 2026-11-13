<script lang="ts">
	import PageMeta from '#lib/ui/PageMeta.svelte';
	import { t } from '#lib/i18n/index.ts';
	import { chapters } from '#lib/modules/chapters.ts';
	import { modulesOf } from '#lib/modules/registry.ts';
	import { chapterHref, glossaryHref } from '#lib/paths.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
</script>

<PageMeta
	title={`StatLab101 – ${t(lang, 'site.tagline')}`}
	description={t(lang, 'site.intro')}
	{lang}
/>

<section class="hero">
	<h1>{t(lang, 'site.tagline')}</h1>
	<p>{t(lang, 'site.intro')}</p>
</section>

<ol class="grid">
	{#each chapters as c (c.id)}
		{@const n = modulesOf(c.id).length}
		<li>
			<a class="card panel" href={chapterHref(lang, c.id)}>
				<span class="num">{c.number}</span>
				<h2>{c.title[lang]}</h2>
				<p>{c.summary[lang]}</p>
				<span class="meta">
					{n === 0
						? t(lang, 'chapter.comingSoon')
						: n === 1
							? t(lang, 'chapter.countOne')
							: t(lang, 'chapter.count', { n })}
				</span>
			</a>
		</li>
	{/each}
</ol>

<p class="glossary-link"><a href={glossaryHref(lang)}>{t(lang, 'home.glossary')} →</a></p>

<style>
	.hero {
		max-width: var(--content-width);
		margin-bottom: 2.5rem;
	}
	.hero h1 {
		font-size: clamp(1.8rem, 4vw, 2.6rem);
		margin: 0.5rem 0 0.75rem;
	}
	.hero p {
		font-size: 1.15rem;
		color: var(--ink-2);
		margin: 0;
	}
	.grid {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 1rem;
	}
	.card {
		display: flex;
		flex-direction: column;
		height: 100%;
		color: inherit;
		text-decoration: none;
		transition:
			border-color 0.15s,
			transform 0.15s;
	}
	.card:hover {
		border-color: var(--accent);
		transform: translateY(-2px);
	}
	.glossary-link {
		margin: 1.5rem 0 0;
	}
	.num {
		font-size: 0.85rem;
		font-weight: 700;
		color: var(--accent);
	}
	h2 {
		font-size: 1.2rem;
		margin: 0.25rem 0 0.5rem;
	}
	p {
		color: var(--ink-2);
		margin: 0 0 1rem;
		flex: 1;
	}
	.meta {
		font-size: 0.85rem;
		color: var(--muted);
	}
</style>
