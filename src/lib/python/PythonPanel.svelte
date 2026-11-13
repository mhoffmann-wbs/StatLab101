<script lang="ts">
	import hljs from 'highlight.js/lib/core';
	import python from 'highlight.js/lib/languages/python';
	import { currentLang, t } from '#lib/i18n/index.ts';

	hljs.registerLanguage('python', python);

	let { code }: { code: string } = $props();
	const lang = $derived(currentLang());
	const html = $derived(hljs.highlight(code, { language: 'python' }).value);
	let copied = $state(false);

	async function copy() {
		await navigator.clipboard.writeText(code);
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}
</script>

<details class="python">
	<summary>
		<span class="badge">py</span>
		{t(lang, 'python.show')}
	</summary>
	<div class="body">
		<div class="bar">
			<small>{t(lang, 'python.note')}</small>
			<button type="button" onclick={copy}
				>{copied ? t(lang, 'python.copied') : t(lang, 'python.copy')}</button
			>
		</div>
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		<pre><code class="hljs">{@html html}</code></pre>
	</div>
</details>

<style>
	.python {
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		margin: 1rem 0;
	}
	summary {
		cursor: pointer;
		padding: 0.6rem 1rem;
		font-weight: 600;
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.badge {
		font-family: var(--mono);
		font-size: 0.75rem;
		background: var(--series-4);
		color: #0b0b0b;
		border-radius: 4px;
		padding: 0 0.35rem;
	}
	.body {
		border-top: 1px solid var(--border);
	}
	.bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		padding: 0.4rem 1rem;
		color: var(--muted);
	}
	.bar button {
		border: 1px solid var(--border);
		background: var(--surface-2);
		color: var(--ink);
		border-radius: 6px;
		padding: 0.15rem 0.6rem;
		cursor: pointer;
		font-size: 0.85rem;
	}
	pre {
		margin: 0;
		padding: 0.75rem 1rem 1rem;
		overflow-x: auto;
		font-size: 0.85rem;
		line-height: 1.5;
	}
	/* Syntax colours from the chart palette so both themes stay readable. */
	pre :global(.hljs-keyword),
	pre :global(.hljs-built_in) {
		color: var(--series-7);
	}
	pre :global(.hljs-string) {
		color: var(--series-6);
	}
	pre :global(.hljs-number),
	pre :global(.hljs-literal) {
		color: var(--series-2);
	}
	pre :global(.hljs-comment) {
		color: var(--muted);
		font-style: italic;
	}
	pre :global(.hljs-title),
	pre :global(.hljs-params) {
		color: var(--series-1);
	}
</style>
