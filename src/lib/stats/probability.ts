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
