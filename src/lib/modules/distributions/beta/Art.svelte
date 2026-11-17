<!-- Tile illustration: a wide dashed prior and a narrow posterior that sharpens, with its 95 % interval (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE, bell } from '#lib/ui/art.ts';

	const prior = bell(100, 48, 30, 14, 226);
	const postClosed = bell(80, 16, 80, 14, 226, { closed: true });
	const post = bell(80, 16, 80, 14, 226);
	const ci = bell(80, 16, 80, 50, 110, { closed: true });
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="soft" d={postClosed} />
	<path class="soft c2 fade" style="--d: 0.5s" d={ci} />
	<line class="axis" x1="12" x2="228" y1={BASE} y2={BASE} />
	<path class="line c4 dashed fade" style="--d: 0s; stroke-width: 1.5" d={prior} />
	<path class="line draw" style="--d: 0.1s" d={post} pathLength="1" />
	<line class="guide fade" style="--d: 0.7s" x1="68" x2="68" y1="14" y2={BASE} />
</svg>
