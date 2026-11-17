/** P(at least two of n people share a birthday), with `days` equally likely birthdays. */
export function birthdayProbability(n: number, days = 365): number {
	if (n < 2) return 0;
	if (n > days) return 1;
	// Sum of logs keeps the product of n factors stable; expm1 keeps precision when the answer is tiny.
	let logNoMatch = 0;
	for (let i = 1; i < n; i++) logNoMatch += Math.log1p(-i / days);
	return -Math.expm1(logNoMatch);
}

/** P(at least one of the other n − 1 people shares *your* birthday). */
export function birthdayMatchYouProbability(n: number, days = 365): number {
	if (n < 2) return 0;
	return -Math.expm1((n - 1) * Math.log1p(-1 / days));
}

/**
 * Gambler's ruin: start with `start` units, bet 1 unit per round, win with probability p,
 * stop at 0 or at `target`. Returns P(reaching target) and the expected number of rounds.
 */
export function gamblersRuin(
	start: number,
	target: number,
	p: number
): { winProbability: number; expectedRounds: number } {
	if (p === 0.5)
		return { winProbability: start / target, expectedRounds: start * (target - start) };
	const r = (1 - p) / p;
	// (1 − r^s) / (1 − r^N), written with expm1 so p close to ½ keeps its precision.
	const lr = Math.log(r);
	const winProbability = Math.expm1(start * lr) / Math.expm1(target * lr);
	const q = 1 - p;
	return {
		winProbability,
		expectedRounds: start / (q - p) - (target / (q - p)) * winProbability
	};
}
