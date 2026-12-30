<script lang="ts">
	import CoffeeExample from './CoffeeExample.svelte';
	import FootballExample from './FootballExample.svelte';
	import RequestsExample from './RequestsExample.svelte';

	let example = $state<'coffee' | 'football' | 'requests'>('coffee');
</script>

{#if example === 'coffee'}
	<CoffeeExample bind:example />
{:else if example === 'football'}
	<FootballExample bind:example />
{:else}
	<RequestsExample bind:example />
{/if}
