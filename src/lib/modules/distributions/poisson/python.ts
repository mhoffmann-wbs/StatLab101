export interface Params {
	lambda: number;
	minutes: number;
	k: number;
	mode: 'eq' | 'ge';
	seed: number;
}

export const python = ({ lambda, minutes, k, mode, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import poisson

rng = np.random.default_rng(seed=${seed})
lam = ${lambda}          # average arrivals per minute
minutes = ${minutes}     # simulated minutes

# Customers per minute: one Poisson draw per minute
counts = rng.poisson(lam, size=minutes)

# Same process, built from arrivals: gaps between customers are exponential (mean 1 / lam)
gaps = rng.exponential(1 / lam, size=int(lam * 10 + 50))
arrival_times = gaps.cumsum()
first_ten = np.bincount(arrival_times[arrival_times < 10].astype(int), minlength=10)
print("Arrivals in the first 10 minutes:", first_ten)

print(f"Simulated mean:     {counts.mean():.2f}  (lambda = {lam})")
print(f"Simulated variance: {counts.var(ddof=1):.2f}  (lambda = {lam})")

${
	mode === 'eq'
		? `k = ${k}
p_theory = poisson.pmf(k, lam)
p_sim = (counts == k).mean()
print(f"P(X = {k}): theory {p_theory:.2%}, simulated {p_sim:.2%}")`
		: `k = ${k}
p_theory = poisson.sf(k - 1, lam)        # P(X >= k) = 1 - P(X <= k - 1)
p_sim = (counts >= k).mean()
print(f"P(X >= {k}): theory {p_theory:.2%}, simulated {p_sim:.2%}")`
}

# Simulated relative frequencies (bars) vs. theoretical pmf (dots)
ks = np.arange(0, int(lam + 4 * np.sqrt(lam) + 3) + 1)
freq = np.bincount(counts, minlength=ks.size)[: ks.size] / minutes
plt.bar(ks, freq, alpha=0.6, label="simulated")
plt.plot(ks, poisson.pmf(ks, lam), "o", color="C1", label="Poisson pmf")
plt.axvline(lam, linestyle="--", color="grey")
plt.xlabel("customers per minute")
plt.ylabel("relative frequency")
plt.legend()
plt.show()
`;
