export interface Params {
	rate: number; // true conversion rate in percent
	pages: number;
	real: number; // pages with a real difference
	mult: number; // rate multiplier of those pages
	seed: number;
}

export const python = ({ rate, pages, real, mult, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
p = ${rate / 100}        # true conversion rate of an ordinary page
k = ${pages}             # number of landing pages
n_real, mult = ${real}, ${mult}    # pages with a real difference and their rate multiplier

# Page sizes: log-uniform between 20 and 20,000 visitors
size = np.exp(rng.uniform(np.log(20), np.log(20000), k)).astype(int)
true_p = np.where(np.arange(k) < n_real, min(1.0, p * mult), p)
conv = rng.binomial(size, true_p)
rate = conv / size

# Pooled rate: what you would use as the centre with real data
p0 = conv.sum() / size.sum()
print(f"pooled conversion rate: {p0:.2%}")

# Funnel limits: p0 +/- z * sqrt(p0 (1 - p0) / n), clamped to [0, 1]
z95, z998 = stats.norm.ppf(1 - 0.05 / 2), stats.norm.ppf(1 - 0.002 / 2)
grid = np.exp(np.linspace(np.log(20), np.log(20000), 200))
se = np.sqrt(p0 * (1 - p0) / grid)
se_pages = np.sqrt(p0 * (1 - p0) / size)
z = (rate - p0) / se_pages
print(f"outside the 95 % limits: {(np.abs(z) > z95).sum()} of {k} (about {0.05 * k:.0f} expected by chance)")
print(f"outside the 99.8 % limits: {(np.abs(z) > z998).sum()} of {k} (about {0.002 * k:.1f} expected by chance)")

order = np.argsort(-rate, kind="stable")
print("\\ntop 5 and bottom 5 by rate:")
for label, idx in [("top", order[:5]), ("bottom", order[::-1][:5])]:
    for i in idx:
        print(f"{label:6s} page {i + 1:3d}: rate {rate[i]:6.2%}, visitors {size[i]:6d}, z = {z[i]:5.2f}")
print(f"median size: all pages {np.median(size):.0f}, top 10 {np.median(size[order[:10]]):.0f}, "
      f"bottom 10 {np.median(size[order[-10:]]):.0f}")

fig, ax = plt.subplots(figsize=(8, 5))
ordinary = np.arange(k) >= n_real
ax.scatter(size[ordinary], rate[ordinary], s=22, label="page")
ax.scatter(size[~ordinary], rate[~ordinary], s=40, marker="D", color="tab:orange", label="real difference")
ax.axhline(p0, color="gray", ls=":", label="pooled rate")
for zz, ls, name in [(z95, "--", "95 % limits"), (z998, "-", "99.8 % limits")]:
    ax.plot(grid, np.clip(p0 + zz * se, 0, 1), color="black", ls=ls, lw=1, label=name)
    ax.plot(grid, np.clip(p0 - zz * se, 0, 1), color="black", ls=ls, lw=1)
ax.set_xscale("log")
ax.set_xlabel("visitors")
ax.set_ylabel("conversion rate")
ax.yaxis.set_major_formatter(lambda v, _: f"{v:.0%}")
ax.legend()
plt.show()
`;
