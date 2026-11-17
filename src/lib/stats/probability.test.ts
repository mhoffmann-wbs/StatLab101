import { describe, it } from 'vitest';
import { birthdayMatchYouProbability, birthdayProbability, gamblersRuin } from './probability.ts';
import { expectClose, fx } from './testing.ts';

describe('birthday problem', () => {
	it.each(fx.birthday)('n=$n, $days days', ({ n, days, p, pYou }) => {
		expectClose(birthdayProbability(n, days), p, 1e-12);
		expectClose(birthdayMatchYouProbability(n, days), pYou, 1e-12);
	});
});

describe("gambler's ruin", () => {
	it.each(fx.gamblersRuin)(
		'start $start, target $target, p=$p',
		({ start, target, p, win, rounds }) => {
			const r = gamblersRuin(start, target, p);
			expectClose(r.winProbability, win, 1e-9);
			expectClose(r.expectedRounds, rounds, 1e-9);
		}
	);
});
