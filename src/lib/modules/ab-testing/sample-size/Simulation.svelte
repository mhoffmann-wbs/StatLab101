<script lang="ts">
	import ConversionExample from './ConversionExample.svelte';
	import RevenueExample from './RevenueExample.svelte';

	let example = $state<'conversion' | 'revenue'>('conversion');
</script>

{#if example === 'conversion'}
	<ConversionExample bind:example />
{:else}
	<RevenueExample bind:example />
{/if}
