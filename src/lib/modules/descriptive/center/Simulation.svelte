<script lang="ts">
	import SalaryExample from './SalaryExample.svelte';
	import ShoeExample from './ShoeExample.svelte';

	let example = $state<'salary' | 'shoes'>('salary');
</script>

{#if example === 'salary'}
	<SalaryExample bind:example />
{:else}
	<ShoeExample bind:example />
{/if}
