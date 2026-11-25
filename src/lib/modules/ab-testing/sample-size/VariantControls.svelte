<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';

	// Rendered twice (part="groups" and part="correction") so each control gets its own grid cell.
	let {
		part,
		groups = $bindable(),
		correction = $bindable()
	}: {
		part: 'groups' | 'correction';
		groups: number;
		correction: 'bonferroni' | 'none';
	} = $props();

	const text = {
		en: {
			groups: 'Number of versions',
			correction: 'Multiple-comparison correction',
			bonferroni: 'Bonferroni',
			none: 'none',
			onlyMany: 'only with 3 or more versions'
		},
		de: {
			groups: 'Anzahl Versionen',
			correction: 'Korrektur für mehrfaches Testen',
			bonferroni: 'Bonferroni',
			none: 'keine',
			onlyMany: 'erst ab 3 Versionen'
		}
	};
	const L = $derived(text[currentLang()]);

	const groupOptions = [2, 3, 4, 5].map((k) => ({ value: k, label: String(k) }));
	const correctionOptions = $derived([
		{ value: 'bonferroni' as const, label: L.bonferroni },
		{ value: 'none' as const, label: L.none }
	]);
</script>

{#if part === 'groups'}
	<div class="field">
		<span class="label">{L.groups}</span>
		<SegmentedControl label={L.groups} options={groupOptions} bind:value={groups} />
	</div>
{:else}
	<div class="field">
		<span class="label">{L.correction}</span>
		<SegmentedControl
			label={L.correction}
			options={correctionOptions}
			bind:value={correction}
			disabled={groups < 3}
		/>
		<!-- Hidden rather than removed, so the layout below does not jump. -->
		<span class="hint" class:hidden={groups >= 3} aria-hidden={groups >= 3}>{L.onlyMany}</span>
	</div>
{/if}

<style>
	.field {
		display: grid;
		gap: 0.35rem;
		justify-items: start;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.hint {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.hint.hidden {
		visibility: hidden;
	}
</style>
