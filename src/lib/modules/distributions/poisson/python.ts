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

export interface RequestsParams {
	lambda: number;
	capacity: number;
	seed: number;
}

export const pythonRequests = ({ lambda, capacity, seed }: RequestsParams) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import poisson

rng = np.random.default_rng(seed=${seed})
lam = ${lambda}   # average requests per second
cap = ${capacity}   # server capacity: requests per second it can handle

# Theory: a second is overloaded when more than cap requests arrive
p_over = poisson.sf(cap, lam)          # P(X > cap)
print(f"P(X > {cap}) = {p_over:.4%}")
print(f"Overloaded seconds per day: {86_400 * p_over:,.2f}")

# Smallest capacity with at most 1 overloaded second per day
needed = int(poisson.isf(1 / 86_400, lam))   # smallest c with P(X > c) <= 1/86400
while poisson.sf(needed, lam) > 1 / 86_400:
    needed += 1
while needed > 0 and poisson.sf(needed - 1, lam) <= 1 / 86_400:
    needed -= 1
headroom = needed - lam
print(f"Capacity needed: {needed}  (headroom {headroom:.1f} = {headroom / np.sqrt(lam):.1f} * sqrt(lam))")

# Simulate one minute: one Poisson draw per second
counts = rng.poisson(lam, size=60)
over = counts > cap
print(f"Overloaded seconds in the simulated minute: {over.sum()} of 60 (theory: {60 * p_over:.2f})")

fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(8, 7))

# Poisson pmf, the tail k > cap highlighted
ks = np.arange(0, int(lam + 5 * np.sqrt(lam) + 3) + 1)
ax1.bar(ks, poisson.pmf(ks, lam), color=np.where(ks > cap, "C1", "C0"), alpha=0.7)
ax1.axvline(cap + 0.5, color="C1")
ax1.set_xlabel("requests in one second")
ax1.set_ylabel("probability")

# The simulated minute, overloaded seconds highlighted
ax2.bar(np.arange(1, 61), counts, color=np.where(over, "C1", "C0"), alpha=0.7)
ax2.axhline(cap, color="C1")
ax2.set_xlabel("second")
ax2.set_ylabel("requests")

plt.tight_layout()
plt.show()
`;
