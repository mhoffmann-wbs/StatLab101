<script lang="ts" generics="T extends string | number">
	let {
		options,
		value = $bindable(),
		label
	}: {
		options: { value: T; label: string }[];
		value: T;
		/** Accessible name of the group. */
		label: string;
	} = $props();

	const name = $props.id();
</script>

<div class="seg" role="radiogroup" aria-label={label}>
	{#each options as o (o.value)}
		<label>
			<input type="radio" {name} value={o.value} bind:group={value} />
			<span>{o.label}</span>
		</label>
	{/each}
</div>

<style>
	.seg {
		display: inline-flex;
		flex-wrap: wrap; /* many or long options wrap on narrow screens instead of widening the page */
		max-width: 100%;
		gap: 2px;
		background: var(--surface-2);
		border-radius: 999px;
		padding: 3px;
	}
	label {
		position: relative;
		cursor: pointer;
	}
	input {
		position: absolute;
		inset: 0;
		opacity: 0;
		margin: 0;
		cursor: pointer;
	}
	span {
		display: block;
		font-size: 0.8rem;
		font-weight: 600;
		padding: 0.15rem 0.7rem;
		border-radius: 999px;
		color: var(--ink-2);
		white-space: nowrap;
	}
	input:checked + span {
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow);
	}
	input:focus-visible + span {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}
</style>
