import type { Alternative } from '#lib/stats/tests.ts';

export type Stat = 'mean' | 'median';

export interface Params {
	a: number[];
	b: number[];
	stat: Stat;
	alternative: Alternative;
	shuffles: number;
	seed: number;
}

export const python = ({ a, b, stat, alternative, shuffles, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

a = np.array([${a.join(', ')}])   # time on page (s), design A
b = np.array([${b.join(', ')}])   # time on page (s), design B

statistic = np.${stat}                 # np.mean or np.median
alternative = "${alternative}"     # "two-sided", "greater" (B > A) or "less" (B < A)
R = ${shuffles}                        # number of shuffles; use at least 10,000 for a stable p-value
rng = np.random.default_rng(seed=${seed})

def effect(x, y):
    return statistic(y) - statistic(x)   # B - A

observed = effect(a, b)
pooled = np.concatenate([a, b])

# Shuffle the labels: a random permutation of the pooled values, the first len(a) become "A"
nulls = np.empty(R)
for i in range(R):
    s = rng.permutation(pooled)
    nulls[i] = effect(s[:len(a)], s[len(a):])

# The observed split counts as one of the shuffles: p = (k + 1) / (R + 1)
tol = 1e-12 * max(1, abs(observed))
p_greater = (np.sum(nulls >= observed - tol) + 1) / (R + 1)
p_less = (np.sum(nulls <= observed + tol) + 1) / (R + 1)
p = {"greater": p_greater, "less": p_less,
     "two-sided": min(1, 2 * min(p_greater, p_less))}[alternative]

print(f"observed {statistic.__name__} difference B - A: {observed:.2f} s")
print(f"permutation p-value ({alternative}): {p:.4f}")

# Comparison 1: SciPy's own permutation test (same effect, so "greater" still means B > A)
res = stats.permutation_test((a, b), effect, permutation_type="independent",
                             alternative=alternative, n_resamples=R, random_state=${seed})
print(f"scipy.stats.permutation_test:        {res.pvalue:.4f}")

# Comparison 2: Welch t-test (a test of means; b comes first so that "greater" means B > A)
welch = stats.ttest_ind(b, a, equal_var=False, alternative=alternative)
print(f"Welch t-test (means):                {welch.pvalue:.4f}")

plt.hist(nulls, bins=30, color="tab:gray", alpha=0.7)
plt.axvline(observed, color="tab:orange", label="observed")
if alternative == "two-sided":
    plt.axvline(-observed, color="tab:orange", linestyle="--")
plt.xlabel(f"{statistic.__name__} difference B - A after shuffling (s)")
plt.ylabel("number of shuffles")
plt.legend()
plt.show()
`;
