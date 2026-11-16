<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';

	let { example = $bindable() }: { example: 'shop' | 'cards' | 'monty' } = $props();

	const text = {
		en: { label: 'Example', shop: 'Online shop', cards: 'Drawing two cards', monty: 'Monty Hall' },
		de: {
			label: 'Beispiel',
			shop: 'Online-Shop',
			cards: 'Zwei Karten ziehen',
			monty: 'Ziegenproblem'
		}
	};
	const L = $derived(text[currentLang()]);
</script>

<div class="ex">
	<span class="label">{L.label}</span>
	<SegmentedControl
		label={L.label}
		options={[
			{ value: 'shop', label: L.shop },
			{ value: 'cards', label: L.cards },
			{ value: 'monty', label: L.monty }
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
