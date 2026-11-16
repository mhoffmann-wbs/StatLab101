<script lang="ts">
	import CoffeeExample from './CoffeeExample.svelte';
	import FootballExample from './FootballExample.svelte';

	let example = $state<'coffee' | 'football'>('coffee');
</script>

{#if example === 'coffee'}
	<CoffeeExample bind:example />
{:else}
	<FootballExample bind:example />
{/if}
