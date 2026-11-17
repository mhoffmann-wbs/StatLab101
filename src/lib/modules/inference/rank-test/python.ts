export interface Params {
	a: number[];
	b: number[];
}

export const python = ({ a, b }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

a = [${a.join(', ')}]   # task completion time (s), design A
b = [${b.join(', ')}]   # task completion time (s), design B

# Mann-Whitney U: b comes first, so U is the number of (a, b) pairs with b > a (ties count 1/2)
mw = stats.mannwhitneyu(b, a, alternative="two-sided", method="asymptotic")
p_superiority = mw.statistic / (len(a) * len(b))

# Welch t-test (a test of means), effect = mean(b) - mean(a)
welch = stats.ttest_ind(b, a, equal_var=False)

print(f"Welch t-test:   mean(B) - mean(A) = {np.mean(b) - np.mean(a):.1f} s, p = {welch.pvalue:.4f}")
print(f"Mann-Whitney:   U = {mw.statistic:.1f}, P(B > A) = {p_superiority:.2f}, p = {mw.pvalue:.4f}")

# Ranks in the combined data
ranks = stats.rankdata(a + b)
print(f"rank sum A = {ranks[:len(a)].sum():.1f}, rank sum B = {ranks[len(a):].sum():.1f}")

rng = np.random.default_rng(1)
for values, x, color, name in [(a, 0, "tab:blue", "A"), (b, 1, "tab:orange", "B")]:
    plt.scatter(x + rng.uniform(-0.08, 0.08, len(values)), values, color=color, alpha=0.8)
    plt.hlines(np.mean(values), x - 0.25, x + 0.25, color=color, label=f"mean {name}")
    plt.hlines(np.median(values), x - 0.25, x + 0.25, color=color, linestyle="--", label=f"median {name}")
plt.xticks([0, 1], ["Design A", "Design B"])
plt.ylabel("task completion time (s)")
plt.legend()
plt.show()
`;
