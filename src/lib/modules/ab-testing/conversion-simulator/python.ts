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
