<script lang="ts">
	import ShopExample from './ShopExample.svelte';
	import CardsExample from './CardsExample.svelte';
	import MontyHallExample from './MontyHallExample.svelte';

	let example = $state<'shop' | 'cards' | 'monty'>('shop');
</script>

{#if example === 'shop'}
	<ShopExample bind:example />
{:else if example === 'cards'}
	<CardsExample bind:example />
{:else}
	<MontyHallExample bind:example />
{/if}
