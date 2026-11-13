export interface Params {
	k: number;
	rates: number[];
	n: number;
	seed: number;
}

export const python = ({ k, rates, n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import chi2, chi2_contingency, norm
from statsmodels.stats.proportion import proportions_ztest
from statsmodels.stats.multitest import multipletests

rng = np.random.default_rng(seed=${seed})
names = list("ABCDE")[:${k}]
rates = [${rates.slice(0, k).join(', ')}]   # true conversion rates (unknown in a real test)
n = ${n}                                 # users per variant
alpha = 0.05

# One experiment: conversions per variant
conv = rng.binomial(n, rates)
table = np.column_stack([conv, n - conv])   # rows: variants, columns: converted / not converted

# Chi-square test of independence (no continuity correction)
stat, p_value, df, expected = chi2_contingency(table, correction=False)
contrib = ((table - expected) ** 2 / expected).sum(axis=1)   # each row's share of the statistic
for name, row, c, r in zip(names, table, contrib, conv / n):
    print(f"{name}: {row[0]} / {n} = {r:.2%}, contribution to chi2 = {c:.2f}")
print(f"chi2 = {stat:.3f}, df = {df}, p = {p_value:.4f}, critical value = {chi2.ppf(1 - alpha, df):.3f}")
print("expected counts:")
print(expected.round(1))

# Pairwise z-tests of every variant against A, raw and Bonferroni-corrected
raw_p = [proportions_ztest([conv[j], conv[0]], [n, n])[1] for j in range(1, ${k})]
reject, p_adj, _, _ = multipletests(raw_p, alpha=alpha, method="bonferroni")
for j, (p, pa, rej) in enumerate(zip(raw_p, p_adj, reject), start=1):
    print(f"{names[j]} vs A: diff = {(conv[j] - conv[0]) / n:+.2%}, p = {p:.4f}, "
          f"Bonferroni p = {pa:.4f}, significant after correction: {rej}")

# Repetition: 1,000 experiments in which all variants convert at A's rate
runs = 1000
c = rng.binomial(n, rates[0], size=(runs, ${k}))
e = c.sum(axis=1, keepdims=True) / ${k}                 # expected conversions per variant
stats = ((c - e) ** 2 * (1 / e + 1 / (n - e))).sum(axis=1)   # chi-square of each run
overall = chi2.sf(stats, ${k} - 1) < alpha

pa, pj = c[:, :1] / n, c[:, 1:] / n
pool = (pa + pj) / 2
with np.errstate(divide="ignore", invalid="ignore"):
    z = (pj - pa) / np.sqrt(pool * (1 - pool) * 2 / n)
pw = np.nan_to_num(2 * norm.sf(np.abs(z)), nan=1.0)   # pairwise p-values vs A
print(f"Overall chi-square significant: {overall.mean():.1%}")
print(f"At least one uncorrected pairwise test significant: {(pw < alpha).any(axis=1).mean():.1%}")
print(f"At least one Bonferroni-corrected pairwise test significant: {(pw < alpha / (${k} - 1)).any(axis=1).mean():.1%}")

xs = np.linspace(0.01, chi2.ppf(0.999, ${k} - 1), 300)
plt.hist(stats, bins=30, density=True, alpha=0.6, label="1,000 repeated A/A/... runs")
plt.plot(xs, chi2.pdf(xs, ${k} - 1), label=f"chi-square, df = {${k - 1}}")
plt.axvline(chi2.ppf(1 - alpha, ${k} - 1), linestyle="--", color="grey", label="critical value")
plt.axvline(stat, color="black", label="your experiment")
plt.xlabel("chi-square statistic")
plt.legend()
plt.show()
`;
