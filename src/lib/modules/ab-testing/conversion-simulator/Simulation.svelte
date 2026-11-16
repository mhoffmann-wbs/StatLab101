<script lang="ts">
	import ButtonExample from './ButtonExample.svelte';
	import EmailExample from './EmailExample.svelte';

	let example = $state<'button' | 'email'>('button');
</script>

{#if example === 'button'}
	<ButtonExample bind:example />
{:else}
	<EmailExample bind:example />
{/if}
