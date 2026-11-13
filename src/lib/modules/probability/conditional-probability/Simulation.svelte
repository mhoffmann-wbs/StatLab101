<script lang="ts">
	import ShopExample from './ShopExample.svelte';
	import CardsExample from './CardsExample.svelte';

	let example = $state<'shop' | 'cards'>('shop');
</script>

{#if example === 'shop'}
	<ShopExample bind:example />
{:else}
	<CardsExample bind:example />
{/if}
