<script lang="ts">
	import AdsExample from './AdsExample.svelte';
	import HousesExample from './HousesExample.svelte';

	let example = $state<'ads' | 'houses'>('ads');
</script>

{#if example === 'ads'}
	<AdsExample bind:example />
{:else}
	<HousesExample bind:example />
{/if}
