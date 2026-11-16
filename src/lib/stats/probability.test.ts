import { describe, it } from 'vitest';
import { birthdayMatchYouProbability, birthdayProbability } from './probability.ts';
import { expectClose, fx } from './testing.ts';

describe('birthday problem', () => {
	it.each(fx.birthday)('n=$n, $days days', ({ n, days, p, pYou }) => {
		expectClose(birthdayProbability(n, days), p, 1e-12);
		expectClose(birthdayMatchYouProbability(n, days), pYou, 1e-12);
	});
});
