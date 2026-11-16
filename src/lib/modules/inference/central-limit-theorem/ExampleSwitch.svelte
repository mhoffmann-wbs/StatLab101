<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';

	let { example = $bindable() }: { example: 'populations' | 'calls' } = $props();

	const text = {
		en: { label: 'Example', populations: 'Populations', calls: 'Call durations' },
		de: { label: 'Beispiel', populations: 'Populationen', calls: 'Gesprächsdauer' }
	};
	const L = $derived(text[currentLang()]);
</script>

<div class="ex">
	<span class="label">{L.label}</span>
	<SegmentedControl
		label={L.label}
		options={[
			{ value: 'populations', label: L.populations },
			{ value: 'calls', label: L.calls }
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
