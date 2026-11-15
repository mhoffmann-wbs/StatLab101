export interface Params {
	lambda: number;
	n: number;
	t: number;
	s: number;
	seed: number;
}

export const python = ({ lambda, n, t, s, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
lam = ${lambda}   # average arrivals per minute
n = ${n}          # number of arrivals

# Waiting times between arrivals. NumPy takes the scale = 1 / lam (the mean gap), not the rate.
gaps = rng.exponential(1 / lam, n)
arrival_times = np.cumsum(gaps)
print("First arrivals (minutes):", np.round(arrival_times[:5], 2))

print(f"Mean gap:   {gaps.mean():.3f}   (theory 1/lam      = {1 / lam:.3f})")
print(f"SD of gaps: {gaps.std(ddof=1):.3f}   (theory 1/lam      = {1 / lam:.3f})")
print(f"Median gap: {np.median(gaps):.3f}   (theory ln(2)/lam = {np.log(2) / lam:.3f})")

# Share of waits longer than t
t = ${t}
print(f"P(wait > {t}): simulated {(gaps > t).mean():.3f}, theory {np.exp(-lam * t):.3f}")

# Memorylessness: among gaps longer than s, look at the remaining wait (gap - s)
s = ${s}
remaining = gaps[gaps > s] - s
print(f"Gaps longer than {s}: {remaining.size}")
if remaining.size > 0:
    print(f"Average remaining wait: {remaining.mean():.3f}   (theory 1/lam = {1 / lam:.3f})")

# Histogram (density scale) vs. exponential pdf; scipy uses scale = 1 / lam too
x = np.linspace(0, 6 / lam, 200)
fig, axes = plt.subplots(1, 2, figsize=(10, 4), sharey=True)
axes[0].hist(gaps, bins=np.linspace(0, 6 / lam, 25), density=True, alpha=0.6, label="all gaps")
axes[0].axvline(gaps.mean(), linestyle="--", color="grey", label="sample mean")
axes[0].axvline(np.median(gaps), linestyle=":", color="grey", label="sample median")
axes[0].set_title("Waiting time between arrivals")
axes[1].hist(remaining, bins=np.linspace(0, 6 / lam, 25), density=True, alpha=0.6, color="C1", label=f"remaining wait after {s} min")
axes[1].set_title(f"Remaining wait, given gap > {s}")
for ax in axes:
    ax.plot(x, stats.expon.pdf(x, scale=1 / lam), color="black", label="exponential pdf")
    ax.set_xlabel("minutes")
    ax.legend()
axes[0].set_ylabel("density")
plt.tight_layout()
plt.show()
`;
