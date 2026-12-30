<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';

	let { example = $bindable() }: { example: 'coffee' | 'football' | 'requests' } = $props();

	const text = {
		en: {
			label: 'Example',
			coffee: 'Coffee shop',
			football: 'Football goals',
			requests: 'Website requests'
		},
		de: { label: 'Beispiel', coffee: 'Café', football: 'Fußballtore', requests: 'Website-Anfragen' }
	};
	const L = $derived(text[currentLang()]);
</script>

<div class="ex">
	<span class="label">{L.label}</span>
	<SegmentedControl
		label={L.label}
		options={[
			{ value: 'coffee', label: L.coffee },
			{ value: 'football', label: L.football },
			{ value: 'requests', label: L.requests }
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
