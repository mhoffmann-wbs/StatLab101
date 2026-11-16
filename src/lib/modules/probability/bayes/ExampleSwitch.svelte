<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';

	let { example = $bindable() }: { example: 'medical' | 'spam' } = $props();

	const text = {
		en: { label: 'Example', medical: 'Medical test', spam: 'Spam filter' },
		de: { label: 'Beispiel', medical: 'Medizinischer Test', spam: 'Spamfilter' }
	};
	const L = $derived(text[currentLang()]);
</script>

<div class="ex">
	<span class="label">{L.label}</span>
	<SegmentedControl
		label={L.label}
		options={[
			{ value: 'medical', label: L.medical },
			{ value: 'spam', label: L.spam }
		]}
		bind:value={example}
	/>
</div>

<style>
	.ex {
		display: grid;
		gap: 0.25rem;
		justify-items: start;
		overflow-x: auto;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
</style>
