export type Correction = 'none' | 'bonferroni' | 'holm' | 'bh';

export interface Params {
	m: number;
	real: number;
	n: number;
	/** relative lift in percent */
	lift: number;
	alpha: number;
	correction: Correction;
	seed: number;
}

const METHOD: Record<Correction, string> = {
	none: '',
	bonferroni: 'bonferroni',
	holm: 'holm',
	bh: 'fdr_bh'
};

const adjust = (c: Correction) =>
	c === 'none'
		? `adj = p                       # no correction: compare the raw p-values with alpha`
		: `adj = multipletests(p, alpha=alpha, method="${METHOD[c]}")[1]   # adjusted p-values`;

const threshold = (c: Correction) =>
	c === 'none'
		? 'thr = np.full(m, alpha)'
		: c === 'bonferroni'
			? 'thr = np.full(m, alpha / m)'
			: c === 'holm'
				? 'thr = alpha / (m - ranks + 1)          # Holm: step-down thresholds'
				: 'thr = ranks * alpha / m               # Benjamini-Hochberg line';

export const python = ({ m, real, n, lift, alpha, correction, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm
from statsmodels.stats.multitest import multipletests

rng = np.random.default_rng(seed=${seed})
m = ${m}                  # number of metrics
real = ${real}                # metrics with a real effect (the first ones)
n = ${n}               # visitors per group
base = 0.10               # baseline conversion rate of every metric
lift = ${lift / 100}              # relative lift of the real effects
alpha = ${alpha}

# One experiment: conversions of A and B on every metric
rate_b = np.where(np.arange(m) < real, base * (1 + lift), base)
conv_a = rng.binomial(n, base, m)
conv_b = rng.binomial(n, rate_b)

# Two-proportion z-test (pooled standard error, two-sided)
pa, pb = conv_a / n, conv_b / n
pool = (conv_a + conv_b) / (2 * n)
se = np.sqrt(pool * (1 - pool) * 2 / n)
z = (pb - pa) / se
p = 2 * norm.sf(np.abs(z))

${adjust(correction)}
winner = adj <= alpha

print("metric  real effect  p-value    adjusted p  winner")
for i in range(m):
    print(f"{i + 1:>6}  {'yes' if i < real else 'no':>11}  {p[i]:9.4f}  {adj[i]:10.4f}  {'WINNER' if winner[i] else ''}")
false_winners = int(np.sum(winner[real:]))
print(f"winners: {winner.sum()}, of which real: {winner[:real].sum()}, false: {false_winners}")
print(f"chance of at least one false winner without correction: {1 - (1 - alpha) ** (m - real):.1%}")

# Sorted p-values against the threshold of the chosen method
order = np.argsort(p)
ranks = np.arange(1, m + 1)
${threshold(correction)}
is_real = order < real
fig, ax = plt.subplots(figsize=(8, 4.5))
ax.step(ranks, thr, where="mid", color="black", label="threshold")
ax.scatter(ranks[is_real], p[order][is_real], color="tab:orange", label="real effect")
ax.scatter(ranks[~is_real], p[order][~is_real], facecolors="none", edgecolors="tab:blue", label="no effect")
ax.set_yscale("log")
ax.set_xlabel("rank of the p-value")
ax.set_ylabel("p-value")
ax.legend()
plt.show()
`;
