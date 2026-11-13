<script lang="ts">
	let {
		items
	}: {
		items: { label: string; color: string; dashed?: boolean }[];
	} = $props();
</script>

<ul class="legend">
	{#each items as item (item.label)}
		<li>
			<svg width="18" height="10" aria-hidden="true">
				<line
					x1="0"
					x2="18"
					y1="5"
					y2="5"
					stroke={item.color}
					stroke-width="2.5"
					stroke-dasharray={item.dashed ? '4 3' : undefined}
				/>
			</svg>
			<span>{item.label}</span>
		</li>
	{/each}
</ul>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
</style>
