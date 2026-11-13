export interface Params {
	n: number;
	level: number;
	count: number;
	seed: number;
}

export const python = ({ n, level, count, seed }: Params) => `import numpy as np
from scipy import stats
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=${seed})
mu, sigma = 200, 8      # true mean and sd of the fill amount (ml)
n = ${n}                # cups per sample
level = ${level}        # confidence level
count = ${count}        # number of samples

samples = rng.normal(mu, sigma, size=(count, n))
means = samples.mean(axis=1)
sems = stats.sem(samples, axis=1)          # s / sqrt(n)

# t-interval for every sample
lo, hi = stats.t.interval(level, df=n - 1, loc=means, scale=sems)

hit = (lo <= mu) & (mu <= hi)
print(f"{hit.sum()} of {count} intervals contain mu ({hit.mean():.1%}), level = {level:.0%}")
print(f"average width: {(hi - lo).mean():.2f} ml")

# show the 100 most recent intervals, newest on top
k = min(count, 100)
y = np.arange(k)
for i in range(k):
    j = count - 1 - i
    color = "tab:blue" if hit[j] else "tab:red"
    plt.plot([lo[j], hi[j]], [i, i], color=color)
    plt.plot(means[j], i, "o", color=color, mfc=color if hit[j] else "white")
plt.axvline(mu, linestyle="--", color="grey")
plt.gca().invert_yaxis()
plt.xlim(180, 220)
plt.yticks([])
plt.xlabel("fill amount (ml)")
plt.show()
`;
