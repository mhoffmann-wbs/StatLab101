export interface Params {
	lambda: number;
	minutes: number;
	k: number;
	mode: 'eq' | 'ge';
	seed: number;
}

export interface FootballParams {
	lambda: number;
	matches: number;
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

export const pythonFootball = ({ lambda, matches, seed }: FootballParams) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import poisson

rng = np.random.default_rng(seed=${seed})
lam = ${lambda}        # average goals per match (a typical rate, not real league data)
matches = ${matches}   # matches in the season

# Goals per match: one Poisson draw per match
goals = rng.poisson(lam, size=matches)

# Same process, built from goal times: gaps are exponential (mean 90 / lam minutes)
gaps = rng.exponential(90 / lam, size=int(lam * 10 + 50))
goal_minutes = gaps.cumsum()
goal_minutes = goal_minutes[goal_minutes < 90]
print("Goal minutes in one match:", np.round(goal_minutes).astype(int))

print(f"Simulated mean:     {goals.mean():.2f}  (lambda = {lam})")
print(f"Simulated variance: {goals.var(ddof=1):.2f}  (lambda = {lam})")

# Goalless matches and high-scoring matches
print(f"P(0 goals):  theory {poisson.pmf(0, lam):.2%}, simulated {(goals == 0).mean():.2%}")
print(f"P(>= 5 goals): theory {poisson.sf(4, lam):.2%}, simulated {(goals >= 5).mean():.2%}")

# Simulated relative frequencies (bars) vs. theoretical pmf (dots)
ks = np.arange(0, int(lam + 4 * np.sqrt(lam) + 3) + 1)
freq = np.bincount(goals, minlength=ks.size)[: ks.size] / matches
plt.bar(ks, freq, alpha=0.6, label="simulated")
plt.plot(ks, poisson.pmf(ks, lam), "o", color="C1", label="Poisson pmf")
plt.axvline(lam, linestyle="--", color="grey")
plt.xlabel("goals per match")
plt.ylabel("relative frequency")
plt.legend()
plt.show()
`;
