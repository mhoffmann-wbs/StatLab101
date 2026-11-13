<script lang="ts">
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { langs, langNames, t } from '#lib/i18n/index.ts';
	import { chapters } from '#lib/modules/chapters.ts';
	import { modulesOf } from '#lib/modules/registry.ts';
	import { chapterHref, glossaryHref, homeHref, moduleHref, switchLangHref } from '#lib/paths.ts';
	import ThemeToggle from '#lib/ui/ThemeToggle.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
	const lang = $derived(data.lang);
	let menuOpen = $state(false);

	afterNavigate(() => (menuOpen = false));

	const isCurrent = (href: string) => page.url.pathname === href;
</script>

<svelte:head>
	{#each langs as l (l)}
		<link rel="alternate" hreflang={l} href={switchLangHref(page.params, l)} />
	{/each}
</svelte:head>

<header class="topbar">
	<button
		class="menu-btn"
		aria-expanded={menuOpen}
		aria-controls="sidebar"
		onclick={() => (menuOpen = !menuOpen)}
	>
		<span aria-hidden="true">☰</span>
		<span class="visually-hidden">{t(lang, 'nav.menu')}</span>
	</button>
	<a class="brand" href={homeHref(lang)}>Stat<span>Lab</span>101</a>
	<div class="spacer"></div>
	<nav class="langs" aria-label={t(lang, 'nav.language')}>
		{#each langs as l (l)}
			<a
				href={switchLangHref(page.params, l)}
				hreflang={l}
				lang={l}
				aria-current={l === lang ? 'true' : undefined}
				title={langNames[l]}>{l.toUpperCase()}</a
			>
		{/each}
	</nav>
	<ThemeToggle label={t(lang, 'theme.toggle')} />
</header>

<div class="shell">
	<aside id="sidebar" class:open={menuOpen}>
		<nav aria-label={t(lang, 'nav.chapters')}>
			<ol class="chapters">
				{#each chapters as c (c.id)}
					{@const mods = modulesOf(c.id)}
					<li>
						<a
							class="chapter-link"
							href={chapterHref(lang, c.id)}
							aria-current={isCurrent(chapterHref(lang, c.id)) ? 'page' : undefined}
						>
							<span class="num">{c.number}</span>{c.title[lang]}
						</a>
						{#if mods.length}
							<ol class="mods">
								{#each mods as m (m.slug)}
									{@const href = moduleHref(lang, m.chapter, m.slug)}
									<li>
										<a {href} aria-current={isCurrent(href) ? 'page' : undefined}>{m.title[lang]}</a
										>
									</li>
								{/each}
							</ol>
						{/if}
					</li>
				{/each}
			</ol>
		</nav>
		<nav class="extra" aria-label={t(lang, 'nav.glossary')}>
			<a
				class="chapter-link"
				href={glossaryHref(lang)}
				aria-current={isCurrent(glossaryHref(lang)) ? 'page' : undefined}
			>
				{t(lang, 'nav.glossary')}
			</a>
		</nav>
	</aside>

	<main>
		{@render children()}
	</main>
</div>

<style>
	.topbar {
		position: sticky;
		top: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		height: 56px;
		padding: 0 1rem;
		background: color-mix(in srgb, var(--page) 88%, transparent);
		backdrop-filter: blur(8px);
		border-bottom: 1px solid var(--border);
	}
	.brand {
		font-weight: 700;
		font-size: 1.15rem;
		color: var(--ink);
		text-decoration: none;
		letter-spacing: -0.01em;
	}
	.brand span {
		color: var(--accent);
	}
	.spacer {
		flex: 1;
	}
	.langs {
		display: flex;
		gap: 2px;
		background: var(--surface-2);
		border-radius: 999px;
		padding: 3px;
	}
	.langs a {
		font-size: 0.8rem;
		font-weight: 600;
		padding: 0.15rem 0.6rem;
		border-radius: 999px;
		color: var(--ink-2);
		text-decoration: none;
	}
	.langs a[aria-current] {
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow);
	}
	.menu-btn {
		display: none;
		background: none;
		border: 0;
		color: var(--ink);
		font-size: 1.3rem;
		cursor: pointer;
		padding: 0.25rem;
	}

	.shell {
		display: grid;
		grid-template-columns: 270px minmax(0, 1fr);
		min-height: calc(100vh - 56px);
	}
	aside {
		border-right: 1px solid var(--border);
		padding: 1.25rem 0.75rem;
		position: sticky;
		top: 56px;
		height: calc(100vh - 56px);
		overflow-y: auto;
	}
	main {
		padding: 2rem clamp(1rem, 4vw, 3rem) 4rem;
		min-width: 0;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.chapters > li {
		margin-bottom: 0.5rem;
	}
	.chapter-link {
		display: flex;
		gap: 0.6rem;
		align-items: baseline;
		font-weight: 600;
		color: var(--ink);
		text-decoration: none;
		padding: 0.3rem 0.5rem;
		border-radius: 6px;
	}
	.extra {
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 1px solid var(--border);
	}
	.num {
		color: var(--muted);
		font-variant-numeric: tabular-nums;
		font-size: 0.85em;
	}
	.mods a {
		display: block;
		padding: 0.2rem 0.5rem 0.2rem 1.9rem;
		font-size: 0.92rem;
		color: var(--ink-2);
		text-decoration: none;
		border-radius: 6px;
	}
	aside a:hover {
		background: var(--surface-2);
	}
	aside a[aria-current='page'] {
		background: color-mix(in srgb, var(--accent) 14%, transparent);
		color: var(--ink);
	}

	@media (max-width: 860px) {
		.menu-btn {
			display: block;
		}
		.shell {
			grid-template-columns: minmax(0, 1fr);
		}
		aside {
			display: none;
			position: fixed;
			z-index: 15;
			inset: 56px 0 0 0;
			height: auto;
			background: var(--page);
			border-right: 0;
		}
		aside.open {
			display: block;
		}
	}
</style>
