<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';

	let { example = $bindable() }: { example: 'income' | 'survivorship' } = $props();

	const text = {
		en: { label: 'Example', income: 'Income survey', survivorship: 'Survivorship bias' },
		de: { label: 'Beispiel', income: 'Einkommensumfrage', survivorship: 'Survivorship Bias' }
	};
	const L = $derived(text[currentLang()]);
</script>

<div class="ex">
	<span class="label">{L.label}</span>
	<SegmentedControl
		label={L.label}
		options={[
			{ value: 'income', label: L.income },
			{ value: 'survivorship', label: L.survivorship }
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
