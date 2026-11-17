<!-- Tile illustration: session dots clustered by user; the naive interval is too narrow, the delta-method one honest. -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';

	// Each column of dots = the sessions of one user; heavy users have tall columns.
	const users = [3, 1, 5, 2, 4, 1, 3, 6, 2, 4, 1, 5];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="16" x2="224" y1="66" y2="66" />
	{#each users as s, u (u)}
		{#each Array.from({ length: s }, (_, j) => j) as k (k)}
			<circle
				class="dot pop c1"
				style="--i: {u}"
				cx={30 + u * 16.5}
				cy={58 - k * 9}
				r="4"
				opacity={u % 3 === 0 ? 1 : 0.55}
			/>
		{/each}
	{/each}
	<g class="c1 grow-x">
		<line class="line" x1="40" x2="200" y1="102" y2="102" />
		<line class="line" x1="40" x2="40" y1="97" y2="107" />
		<line class="line" x1="200" x2="200" y1="97" y2="107" />
	</g>
	<g class="c2">
		<line class="line" x1="100" x2="140" y1="86" y2="86" />
		<line class="line" x1="100" x2="100" y1="81" y2="91" />
		<line class="line" x1="140" x2="140" y1="81" y2="91" />
		<circle class="dot" cx="120" cy="86" r="3.5" />
	</g>
</svg>
