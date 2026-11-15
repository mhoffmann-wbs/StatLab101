// Corrections for testing many hypotheses at once. Each function returns adjusted p-values in the
// input order; reject hypothesis i at level α when adjusted[i] ≤ α.

/** Bonferroni: p · m, capped at 1. Controls the chance of at least one false positive (FWER). */
export function bonferroni(ps: number[]): number[] {
	return ps.map((p) => Math.min(1, p * ps.length));
}

/** Holm's step-down method: also controls the FWER, but never rejects less than Bonferroni. */
export function holm(ps: number[]): number[] {
	const m = ps.length;
	const order = ps.map((_, i) => i).sort((i, j) => ps[i] - ps[j]);
	const adj = new Array<number>(m);
	let running = 0;
	order.forEach((idx, k) => {
		running = Math.max(running, Math.min(1, (m - k) * ps[idx]));
		adj[idx] = running;
	});
	return adj;
}

/**
 * Benjamini–Hochberg step-up method: controls the expected share of false positives among the
 * rejections (FDR). Same as `scipy.stats.false_discovery_control(ps, method='bh')`.
 */
export function benjaminiHochberg(ps: number[]): number[] {
	const m = ps.length;
	const order = ps.map((_, i) => i).sort((i, j) => ps[j] - ps[i]); // largest first
	const adj = new Array<number>(m);
	let running = 1;
	order.forEach((idx, k) => {
		const rank = m - k;
		running = Math.min(running, (ps[idx] * m) / rank);
		adj[idx] = running;
	});
	return adj;
}
