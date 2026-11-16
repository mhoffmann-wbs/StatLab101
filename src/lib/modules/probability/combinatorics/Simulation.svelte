<script lang="ts">
	import IceCreamExample from './IceCreamExample.svelte';
	import BirthdayExample from './BirthdayExample.svelte';

	let example = $state<'ice' | 'birthday'>('ice');
</script>

{#if example === 'ice'}
	<IceCreamExample bind:example />
{:else}
	<BirthdayExample bind:example />
{/if}
