export interface Params {
	rateA: number;
	rateB: number;
	visitorsPerDay: number;
	days: number;
	alpha: number;
	seed: number;
}

export const python = ({
	rateA,
	rateB,
	visitorsPerDay,
	days,
	alpha,
	seed
}: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm
from statsmodels.stats.proportion import proportions_ztest

rng = np.random.default_rng(seed=${seed})
rate_a, rate_b = ${rateA}, ${rateB}     # true conversion rates (unknown in a real test)
per_group_per_day = ${Math.round(visitorsPerDay / 2)}
days = ${days}
alpha = ${alpha}

# Conversions per day and group, then running totals
conv_a = rng.binomial(per_group_per_day, rate_a, size=days).cumsum()
conv_b = rng.binomial(per_group_per_day, rate_b, size=days).cumsum()
n = per_group_per_day * np.arange(1, days + 1)

# Two-proportion z-test after every day (order B, A -> the effect is B - A)
p_values = [proportions_ztest([conv_b[d], conv_a[d]], [n[d], n[d]])[1] for d in range(days)]

# Result at the end
p_a, p_b = conv_a[-1] / n[-1], conv_b[-1] / n[-1]
se = np.sqrt(p_a * (1 - p_a) / n[-1] + p_b * (1 - p_b) / n[-1])
z_crit = norm.ppf(1 - alpha / 2)
low, high = (p_b - p_a) - z_crit * se, (p_b - p_a) + z_crit * se

print(f"A: {conv_a[-1]} / {n[-1]} = {p_a:.2%}")
print(f"B: {conv_b[-1]} / {n[-1]} = {p_b:.2%}")
print(f"Difference B - A: {p_b - p_a:+.2%}  (CI {low:+.2%} to {high:+.2%})")
print(f"p-value: {p_values[-1]:.4f} ->", "significant" if p_values[-1] < alpha else "not significant")

plt.plot(np.arange(1, days + 1), p_values)
plt.axhline(alpha, linestyle="--", color="grey", label=f"alpha = {alpha}")
plt.yscale("log")
plt.xlabel("day")
plt.ylabel("p-value")
plt.legend()
plt.show()
`;

export interface EmailParams {
	rateA: number;
	rateB: number;
	n: number;
	seed: number;
}

export const pythonEmail = ({ rateA, rateB, n, seed }: EmailParams) => `import numpy as np
from scipy.stats import norm
from statsmodels.stats.proportion import proportions_ztest

rng = np.random.default_rng(seed=${seed})
rate_a, rate_b = ${rateA}, ${rateB}   # true click-through rates (unknown in a real test)
n = ${n}                              # delivered e-mails per subject line
alpha = 0.05
z_crit = norm.ppf(1 - alpha / 2)

# One newsletter: clicks per subject line
clicks_a = rng.binomial(n, rate_a)
clicks_b = rng.binomial(n, rate_b)
p_a, p_b = clicks_a / n, clicks_b / n
se = np.sqrt(p_a * (1 - p_a) / n + p_b * (1 - p_b) / n)
diff = p_b - p_a
_, p_value = proportions_ztest([clicks_b, clicks_a], [n, n])  # order B, A -> effect is B - A

print(f"A: {clicks_a} / {n} = {p_a:.2%}")
print(f"B: {clicks_b} / {n} = {p_b:.2%}")
print(f"Difference B - A: {diff:+.2%}  (CI {diff - z_crit * se:+.2%} to {diff + z_crit * se:+.2%})")
print(f"Relative lift: {diff / p_a:+.1%}")
print(f"p-value: {p_value:.4f} ->", "significant" if p_value < alpha else "not significant")

# Send 100 newsletters and count how often the test detects the difference (empirical power)
runs = 100
ca = rng.binomial(n, rate_a, size=runs)
cb = rng.binomial(n, rate_b, size=runs)
pool = (ca + cb) / (2 * n)
z = (cb / n - ca / n) / np.sqrt(pool * (1 - pool) * 2 / n)
p_values = 2 * norm.sf(np.abs(z))
print(f"Significant in {np.sum(p_values < alpha)} of {runs} sends")

# Per-group sample size for 80 % power (normal approximation)
p_bar = (rate_a + rate_b) / 2
num = z_crit * np.sqrt(2 * p_bar * (1 - p_bar)) + norm.ppf(0.8) * np.sqrt(
    rate_a * (1 - rate_a) + rate_b * (1 - rate_b)
)
print(f"Needed per group for 80 % power: {int(np.ceil((num / (rate_b - rate_a)) ** 2))}")
`;
