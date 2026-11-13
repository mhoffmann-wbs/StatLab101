export interface Params {
	rate: number;
	visitorsPerDay: number;
	days: number;
	looks: 'daily' | 'weekly' | 'end';
	experiments: number;
	seed: number;
}

const looksCode = (looks: Params['looks']) =>
	looks === 'daily'
		? 'np.arange(1, days + 1)                         # look every day'
		: looks === 'weekly'
			? 'np.unique(np.append(np.arange(7, days + 1, 7), days))  # every 7th day + the last day'
			: 'np.array([days])                               # only at the end';

export const python = ({
	rate,
	visitorsPerDay,
	days,
	looks,
	experiments,
	seed
}: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm

rng = np.random.default_rng(seed=${seed})
rate = ${rate}            # same true conversion rate in A and B -> an A/A test
n_per_day = ${visitorsPerDay}     # visitors per day and group
days = ${days}
alpha = 0.05
n_experiments = ${experiments}

# Conversions per day and group (rows = experiments), then running totals
conv_a = rng.binomial(n_per_day, rate, size=(n_experiments, days)).cumsum(axis=1)
conv_b = rng.binomial(n_per_day, rate, size=(n_experiments, days)).cumsum(axis=1)
n = n_per_day * np.arange(1, days + 1)          # visitors per group after each day

# Pooled two-proportion z-test after every day, for all experiments at once
p_pool = (conv_a + conv_b) / (2 * n)
se = np.sqrt(p_pool * (1 - p_pool) * 2 / n)
z = np.divide(conv_b / n - conv_a / n, se, out=np.zeros_like(se), where=se > 0)
p_values = 2 * norm.sf(np.abs(z))               # shape: (experiments, days)

# A "winner" is declared if p < alpha at any of the looks
looks = ${looksCode(looks)}
end_only = (p_values[:, -1] < alpha).mean()
peeking = (p_values[:, looks - 1] < alpha).any(axis=1).mean()
print(f"False positives, only at the end: {end_only:.1%}")
print(f"False positives, with ${looks === 'daily' ? 'daily' : looks === 'weekly' ? 'weekly' : 'end-only'} looks: {peeking:.1%}")

# A few p-value paths
plt.plot(np.arange(1, days + 1), p_values[:30].T, color="grey", alpha=0.4, lw=1)
plt.axhline(alpha, linestyle="--", color="black", label="alpha = 0.05")
plt.yscale("log")
plt.ylim(1e-4, 1)
plt.xlabel("day")
plt.ylabel("p-value")
plt.legend()
plt.show()
`;
