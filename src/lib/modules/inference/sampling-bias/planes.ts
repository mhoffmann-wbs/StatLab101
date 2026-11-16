import type { Rng } from '#lib/stats/rng.ts';

export const SECTIONS = ['engine', 'cockpit', 'fuel', 'fuselage', 'wings', 'tail'] as const;
export type Section = (typeof SECTIONS)[number];

type Pt = [number, number];

// Top-down silhouette in a 400 x 240 box, nose pointing left. Each section is one or more polygons.
const mirror = (poly: Pt[]): Pt[] => poly.map(([x, y]) => [x, 240 - y] as Pt);
const WING: Pt[] = [
	[160, 100],
	[218, 100],
	[262, 16],
	[226, 16]
];
const STAB: Pt[] = [
	[326, 107],
	[352, 107],
	[378, 66],
	[358, 66]
];

export const SHAPES: Record<Section, Pt[][]> = {
	engine: [
		[
			[24, 120],
			[44, 108],
			[100, 102],
			[100, 138],
			[44, 132]
		]
	],
	cockpit: [
		[
			[100, 102],
			[150, 100],
			[150, 140],
			[100, 138]
		]
	],
	fuel: [
		[
			[150, 100],
			[226, 100],
			[226, 140],
			[150, 140]
		]
	],
	fuselage: [
		[
			[226, 100],
			[322, 107],
			[322, 133],
			[226, 140]
		]
	],
	wings: [WING, mirror(WING)],
	tail: [
		[
			[322, 107],
			[392, 114],
			[392, 126],
			[322, 133]
		],
		STAB,
		mirror(STAB)
	]
};

const polyArea = (p: Pt[]) => {
	let a = 0;
	for (let i = 0; i < p.length; i++) {
		const [x1, y1] = p[i];
		const [x2, y2] = p[(i + 1) % p.length];
		a += x1 * y2 - x2 * y1;
	}
	return Math.abs(a) / 2;
};

/** Area of each section in square units of the drawing. */
export const AREA: Record<Section, number> = Object.fromEntries(
	SECTIONS.map((s) => [s, SHAPES[s].reduce((sum, p) => sum + polyArea(p), 0)])
) as Record<Section, number>;
const TOTAL_AREA = SECTIONS.reduce((s, k) => s + AREA[k], 0);

const inside = (p: Pt[], x: number, y: number) => {
	let c = false;
	for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
		const [xi, yi] = p[i];
		const [xj, yj] = p[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
	}
	return c;
};

/** A uniformly random point inside one of the section's polygons (area-weighted). */
function pointIn(section: Section, rng: Rng): Pt {
	const polys = SHAPES[section];
	let r = rng.next() * AREA[section];
	let poly = polys[polys.length - 1];
	for (const p of polys) {
		r -= polyArea(p);
		if (r < 0) {
			poly = p;
			break;
		}
	}
	const xs = poly.map((q) => q[0]);
	const ys = poly.map((q) => q[1]);
	const x0 = Math.min(...xs);
	const y0 = Math.min(...ys);
	const w = Math.max(...xs) - x0;
	const h = Math.max(...ys) - y0;
	for (;;) {
		const x = x0 + rng.next() * w;
		const y = y0 + rng.next() * h;
		if (inside(poly, x, y)) return [x, y];
	}
}

export const BASE_LETHALITY = 0.05;
export const FUEL_FACTOR = 0.3;
export const MEAN_HITS = 3;

/** Probability that a single hit in this section brings the plane down. */
export function lethality(section: Section, engineHit: number): number {
	if (section === 'engine' || section === 'cockpit') return engineHit;
	if (section === 'fuel') return Math.max(BASE_LETHALITY, FUEL_FACTOR * engineHit);
	return BASE_LETHALITY;
}

export interface Hit {
	section: Section;
	x: number;
	y: number;
}
export interface Plane {
	hits: Hit[];
	returned: boolean;
}

/** Where the holes are and whether a hit was fatal does not change the random stream, so changing
 *  the lethality keeps the same hits and only changes who comes back. */
export function flyMissions(n: number, engineHit: number, rng: Rng): Plane[] {
	const planes: Plane[] = [];
	for (let i = 0; i < n; i++) {
		const k = rng.poisson(MEAN_HITS);
		const hits: Hit[] = [];
		let returned = true;
		for (let j = 0; j < k; j++) {
			let r = rng.next() * TOTAL_AREA;
			let section: Section = SECTIONS[SECTIONS.length - 1];
			for (const s of SECTIONS) {
				r -= AREA[s];
				if (r < 0) {
					section = s;
					break;
				}
			}
			const [x, y] = pointIn(section, rng);
			const u = rng.next();
			if (u < lethality(section, engineHit)) returned = false;
			hits.push({ section, x, y });
		}
		planes.push({ hits, returned });
	}
	return planes;
}

/** Holes per unit area relative to an even spread over the whole plane (1 = as expected). */
export function relativeDensity(planes: Plane[]): Record<Section, number | null> {
	const counts = Object.fromEntries(SECTIONS.map((s) => [s, 0])) as Record<Section, number>;
	let total = 0;
	for (const p of planes)
		for (const h of p.hits) {
			counts[h.section]++;
			total++;
		}
	return Object.fromEntries(
		SECTIONS.map((s) => [s, total ? counts[s] / total / (AREA[s] / TOTAL_AREA) : null])
	) as Record<Section, number | null>;
}
