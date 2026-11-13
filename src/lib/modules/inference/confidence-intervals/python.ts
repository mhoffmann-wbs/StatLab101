export interface Params {
	example?: 'mean' | 'rate';
	n: number;
	level: number;
	count: number;
	seed: number;
	p?: number;
	method?: 'wald' | 'wilson';
}

const mean = ({ n, level, count, seed }: Params) => `import numpy as np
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

const rate = ({ n, level, count, seed, p = 0.05, method = 'wald' }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from statsmodels.stats.proportion import proportion_confint

rng = np.random.default_rng(seed=${seed})
p = ${p}                # true conversion rate
n = ${n}                # visitors per sample
level = ${level}        # confidence level
count = ${count}        # number of samples
alpha = 1 - level

conversions = rng.binomial(n, p, size=count)
phat = conversions / n

# Wald: p-hat +/- z * sqrt(p-hat (1 - p-hat) / n); Wilson: score interval
wald_lo, wald_hi = proportion_confint(conversions, n, alpha=alpha, method="normal")
wil_lo, wil_hi = proportion_confint(conversions, n, alpha=alpha, method="wilson")

for name, lo, hi in [("Wald", wald_lo, wald_hi), ("Wilson", wil_lo, wil_hi)]:
    hit = (lo <= p) & (p <= hi)
    print(f"{name:7s} coverage: {hit.mean():.1%} (level = {level:.0%}), average width: {(hi - lo).mean():.3f}")
print(f"samples with 0 conversions: {(conversions == 0).sum()} of {count}")

# show the 100 most recent intervals of one method, newest on top
lo, hi = ${method === 'wald' ? 'wald_lo, wald_hi' : 'wil_lo, wil_hi'}   # ${method === 'wald' ? 'Wald' : 'Wilson'}
hit = (lo <= p) & (p <= hi)
k = min(count, 100)
for i in range(k):
    j = count - 1 - i
    color = "tab:blue" if hit[j] else "tab:red"
    plt.plot([lo[j] * 100, hi[j] * 100], [i, i], color=color)
    plt.plot(phat[j] * 100, i, "o", color=color, mfc=color if hit[j] else "white")
plt.axvline(p * 100, linestyle="--", color="grey")
plt.gca().invert_yaxis()
plt.yticks([])
plt.xlabel("conversion rate (%)")
plt.show()
`;

export const python = (params: Params) => (params.example === 'rate' ? rate(params) : mean(params));
