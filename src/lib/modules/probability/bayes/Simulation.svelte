<script lang="ts">
	import MedicalExample from './MedicalExample.svelte';
	import SpamExample from './SpamExample.svelte';

	let example = $state<'medical' | 'spam'>('medical');
</script>

{#if example === 'medical'}
	<MedicalExample bind:example />
{:else}
	<SpamExample bind:example />
{/if}
