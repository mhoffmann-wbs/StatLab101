export interface Params {
	p: number;
	n: number;
	k: number;
	m: number;
	seed: number;
}

export const python = ({ p, n, k, m, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
p = ${p}    # probability of a success in one trial (a six: 1/6)
n = ${Math.max(n, 1)}    # number of repeated experiments

# Number of trials until (and including) the first success: 1, 2, 3, ...
tries = rng.geometric(p, n)
print("First experiments:", tries[:10])

dist = stats.geom(p)   # same convention: support starts at 1
print(f"Mean tries:   {tries.mean():.3f}   (theory 1/p = {dist.mean():.3f})")
print(f"Median tries: {np.median(tries):.1f}   (theory {dist.median():.0f})")

k = ${k}
print(f"P(X <= {k}): simulated {(tries <= k).mean():.3f}, theory {dist.cdf(k):.3f}")

# Memorylessness: among experiments with more than m failures, look at the remaining tries
m = ${m}
remaining = tries[tries > m] - m
print(f"Experiments needing more than {m} tries: {remaining.size} of {n}")
if remaining.size > 0:
    print(f"Average remaining tries: {remaining.mean():.3f}   (theory 1/p = {1 / p:.3f})")

# Relative frequencies vs. the pmf
kmax = int(min(60, max(8, np.ceil(np.log(0.01) / np.log(1 - p)))))
ks = np.arange(1, kmax + 1)
fig, axes = plt.subplots(1, 2, figsize=(10, 4), sharey=True)
axes[0].bar(ks, np.bincount(tries, minlength=kmax + 1)[1 : kmax + 1] / n, alpha=0.6, label="simulated")
axes[0].set_title("Tries until the first success")
axes[1].bar(ks, np.bincount(remaining, minlength=kmax + 1)[1 : kmax + 1] / max(remaining.size, 1), alpha=0.6, color="C1", label=f"remaining tries after {m} failures")
axes[1].set_title(f"Remaining tries, given more than {m} failures")
for ax in axes:
    ax.plot(ks, dist.pmf(ks), "ko-", ms=3, label="geometric pmf")
    ax.set_xlabel("number of tries")
    ax.legend()
axes[0].set_ylabel("relative frequency")
plt.tight_layout()
plt.show()
`;
