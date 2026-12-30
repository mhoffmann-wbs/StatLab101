<script lang="ts">
	import SalaryExample from './SalaryExample.svelte';
	import ShoeExample from './ShoeExample.svelte';
	import HouseExample from './HouseExample.svelte';

	let example = $state<'salary' | 'shoes' | 'houses'>('salary');
</script>

{#if example === 'salary'}
	<SalaryExample bind:example />
{:else if example === 'shoes'}
	<ShoeExample bind:example />
{:else}
	<HouseExample bind:example />
{/if}
