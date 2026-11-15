<script lang="ts">
	import PageMeta from '#lib/ui/PageMeta.svelte';
	import ChapterArt from '#lib/ui/ChapterArt.svelte';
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
			<a class="tile" href={chapterHref(lang, c.id)}>
				<div class="art">
					<ChapterArt chapter={c.id} />
				</div>
				<div class="body">
					<span class="num">{c.number}</span>
					<h2>{c.title[lang]}</h2>
					<p>{c.summary[lang]}</p>
					<span class="meta">
						{n === 0
							? t(lang, 'chapter.comingSoon')
							: n === 1
								? t(lang, 'chapter.countOne')
								: t(lang, 'chapter.count', { n })}
						<span class="arrow" aria-hidden="true">→</span>
					</span>
				</div>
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
		max-width: 1000px;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem;
	}
	.tile {
		display: flex;
		flex-direction: column;
		height: 100%;
		overflow: hidden;
		color: inherit;
		text-decoration: none;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: calc(var(--radius) + 4px);
		box-shadow: var(--shadow);
		transition:
			border-color 0.2s,
			box-shadow 0.2s,
			transform 0.2s;
	}
	.tile:hover,
	.tile:focus-visible {
		border-color: var(--accent);
		box-shadow: 0 6px 24px color-mix(in srgb, var(--accent) 18%, transparent);
	}
	.art {
		height: 150px;
		padding: 1rem 1.5rem 0.75rem;
		background:
			radial-gradient(
				circle at 50% 120%,
				color-mix(in srgb, var(--accent) 10%, transparent),
				transparent 70%
			),
			var(--surface-2);
		border-bottom: 1px solid var(--border);
	}
	.body {
		display: flex;
		flex-direction: column;
		flex: 1;
		padding: 1rem 1.25rem 1.1rem;
	}
	.arrow {
		display: inline-block;
		margin-left: 0.25rem;
		transition: transform 0.2s;
	}
	.tile:hover .arrow,
	.tile:focus-visible .arrow {
		transform: translateX(4px);
	}
	@media (prefers-reduced-motion: no-preference) {
		.tile:hover,
		.tile:focus-visible {
			transform: translateY(-3px);
		}
	}
	@media (max-width: 640px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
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
