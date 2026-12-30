<script lang="ts">
	import HeightExample from './HeightExample.svelte';
	import ScoresExample from './ScoresExample.svelte';
	import MeasurementExample from './MeasurementExample.svelte';

	let example = $state<'height' | 'scores' | 'measurement'>('height');
</script>

{#if example === 'height'}
	<HeightExample bind:example />
{:else if example === 'scores'}
	<ScoresExample bind:example />
{:else}
	<MeasurementExample bind:example />
{/if}
