<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';

	let { example = $bindable() }: { example: 'salary' | 'shoes' | 'houses' } = $props();

	const text = {
		en: { label: 'Example', salary: 'Salaries', shoes: 'Shoe sizes', houses: 'House prices' },
		de: { label: 'Beispiel', salary: 'Gehälter', shoes: 'Schuhgrößen', houses: 'Hauspreise' }
	};
	const L = $derived(text[currentLang()]);
</script>

<div class="ex">
	<span class="label">{L.label}</span>
	<SegmentedControl
		label={L.label}
		options={[
			{ value: 'salary', label: L.salary },
			{ value: 'shoes', label: L.shoes },
			{ value: 'houses', label: L.houses }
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
