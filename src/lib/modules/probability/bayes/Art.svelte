<!-- Tile illustration: grid of 200 people; the positive tests light up and most of them are false alarms. -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(21);
	const cols = 25;
	const total = 200;
	const ids = Array.from({ length: total }, (_, i) => i);
	for (let i = total - 1; i > 0; i--) {
		const j = Math.floor(rng.next() * (i + 1));
		[ids[i], ids[j]] = [ids[j], ids[i]];
	}
	const sick = new Set(ids.slice(0, 4));
	const falsePos = new Set(ids.slice(4, 15));
	const people = ids.map((_, i) => ({
		x: 20 + (i % cols) * 8.2 + 2,
		y: 14 + Math.floor(i / cols) * 12.5,
		kind: sick.has(i) ? 'sick' : falsePos.has(i) ? 'fp' : 'ok'
	}));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each people as p, i (i)}
		{#if p.kind === 'ok'}
			<circle class="dot grey" cx={p.x} cy={p.y} r="3" />
		{:else if p.kind === 'fp'}
			<circle
				class="dot grey turn pop"
				style="--to: var(--series-1); --i: {i % 11}"
				cx={p.x}
				cy={p.y}
				r="3"
			/>
		{:else}
			<circle class="dot c2" cx={p.x} cy={p.y} r="3.4" />
		{/if}
	{/each}
</svg>

<style>
	.dot.grey {
		--c: var(--ink-2);
		opacity: 0.4;
		transition: opacity 0.3s;
	}
	:global(.tile:is(:hover, :focus-visible)) .dot.grey.turn {
		--c: var(--series-1);
		opacity: 1;
	}
</style>
