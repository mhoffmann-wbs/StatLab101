<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';

	let { example = $bindable() }: { example: 'freethrow' | 'galton' } = $props();

	const text = {
		en: { label: 'Example', freethrow: 'Free throws', galton: 'Galton board' },
		de: { label: 'Beispiel', freethrow: 'Freiwürfe', galton: 'Galtonbrett' }
	};
	const L = $derived(text[currentLang()]);
</script>

<div class="ex">
	<span class="label">{L.label}</span>
	<SegmentedControl
		label={L.label}
		options={[
			{ value: 'freethrow', label: L.freethrow },
			{ value: 'galton', label: L.galton }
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
