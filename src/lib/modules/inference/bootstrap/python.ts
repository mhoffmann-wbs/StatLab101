import type { Stat } from './population.ts';
import { SCALE, SIGMA } from './population.ts';

export interface Params {
	stat: Stat;
	n: number;
	level: number; // 0.8 … 0.99
	seed: number;
	reps: number;
}

const statCode: Record<Stat, { name: string; rows: (a: string) => string; scipy: string }> = {
	mean: { name: 'mean', rows: (a) => `${a}.mean(axis=1)`, scipy: 'np.mean' },
	median: { name: 'median', rows: (a) => `np.median(${a}, axis=1)`, scipy: 'np.median' },
	p90: {
		name: '90th percentile',
		rows: (a) => `np.percentile(${a}, 90, axis=1)`,
		scipy: 'lambda a, axis: np.percentile(a, 90, axis=axis)'
	}
};

export const python = ({ stat, n, level, seed, reps }: Params) => {
	const s = statCode[stat];
	const B = Math.max(1000, reps); // at least 1,000 resamples, or as many as you drew above
	const tInterval =
		stat === 'mean'
			? `
# For the mean there is also a formula: the t-interval
t_lo, t_hi = stats.t.interval(${level}, df=n - 1, loc=x.mean(), scale=stats.sem(x))
print(f"t-interval: [{t_lo:.1f}, {t_hi:.1f}]")
`
			: '';
	return `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
n = ${n}
level = ${level}               # confidence level
B = ${B}                      # number of resamples

# One sample of delivery times (minutes): lognormal, true median ${SCALE}
# (NumPy draws different numbers than the app, so this is another sample from the same population)
x = ${SCALE} * np.exp(${SIGMA} * rng.standard_normal(n))
observed = ${s.rows('x[None, :]')}[0]

# Bootstrap: B resamples of size n, drawn with replacement, one statistic per resample
boot = rng.choice(x, size=(B, n), replace=True)
replicates = ${s.rows('boot')}

lo, hi = np.percentile(replicates, [100 * (1 - level) / 2, 100 * (1 + level) / 2])
print(f"sample ${s.name}: {observed:.1f} min")
print(f"bootstrap SE: {replicates.std(ddof=1):.2f} min")
print(f"{level:.0%} percentile interval: [{lo:.1f}, {hi:.1f}]")
${tInterval}
# The same in one call (scipy >= 1.7):
# res = stats.bootstrap((x,), ${s.scipy}, method="percentile", confidence_level=level)
# print(res.confidence_interval, res.standard_error)

plt.hist(replicates, bins=40, color="tab:blue", alpha=0.6)
plt.axvspan(lo, hi, color="tab:blue", alpha=0.15, label=f"{level:.0%} interval")
plt.axvline(observed, color="black", linestyle="--", label="sample ${s.name}")
plt.xlabel("${s.name} of a resample (min)")
plt.ylabel("number of resamples")
plt.legend()
plt.show()
`;
};
