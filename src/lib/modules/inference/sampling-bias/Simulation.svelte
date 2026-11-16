<script lang="ts">
	import IncomeExample from './IncomeExample.svelte';
	import SurvivorshipExample from './SurvivorshipExample.svelte';

	let example = $state<'income' | 'survivorship'>('income');
</script>

{#if example === 'income'}
	<IncomeExample bind:example />
{:else}
	<SurvivorshipExample bind:example />
{/if}
