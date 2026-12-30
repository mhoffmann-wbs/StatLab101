<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';

	let { example = $bindable() }: { example: 'height' | 'scores' | 'measurement' } = $props();

	const text = {
		en: {
			label: 'Example',
			height: 'Body height',
			scores: 'Test scores',
			measurement: 'Measurement error'
		},
		de: { label: 'Beispiel', height: 'Körpergröße', scores: 'Testwerte', measurement: 'Messfehler' }
	};
	const L = $derived(text[currentLang()]);
</script>

<div class="ex">
	<span class="label">{L.label}</span>
	<SegmentedControl
		label={L.label}
		options={[
			{ value: 'height', label: L.height },
			{ value: 'scores', label: L.scores },
			{ value: 'measurement', label: L.measurement }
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
