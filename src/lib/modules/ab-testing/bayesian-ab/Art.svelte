<!-- Tile illustration: a wide dashed prior and two posterior curves that rise, narrow and separate (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE, bell } from '#lib/ui/art.ts';

	const prior = bell(120, 62, 22, 14, 226);
	const aClosed = bell(96, 17, 76, 14, 226, { closed: true });
	const aLine = bell(96, 17, 76, 14, 226);
	const bClosed = bell(142, 17, 76, 14, 226, { closed: true });
	const bLine = bell(142, 17, 76, 14, 226);
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="12" x2="228" y1={BASE} y2={BASE} />
	<path class="line c4 dashed fade" style="--d: 0s; stroke-width: 1.5" d={prior} />
	<path class="soft c1 grow" style="--i: 0" d={aClosed} />
	<path class="soft c2 grow" style="--i: 1" d={bClosed} />
	<path class="line c1 draw" style="--d: 0.1s" d={aLine} pathLength="1" />
	<path class="line c2 draw" style="--d: 0.2s" d={bLine} pathLength="1" />
</svg>
