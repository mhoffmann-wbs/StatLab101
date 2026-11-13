import type { Method } from './population';

export interface Params {
	method: Method;
	n: number;
	seed: number;
}

const WEIGHT_LINE: Record<Method, string> = {
	random: '[1, 1, 1, 1])            # random sample: everyone equally likely',
	campus: '[15, 1, 1, 1])           # campus survey: students 15x more likely',
	online: '[3, 1, 0.5, 0.1])        # online survey: students respond most, retirees least'
};

export const python = ({ method, n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=${seed})

# Population of 10 000 adults in 4 groups: students, employees, self-employed, retirees
shares = [0.12, 0.55, 0.08, 0.25]
medians = [800, 2400, 3000, 1600]      # monthly net income in EUR (lognormal)
sigmas = [0.40, 0.35, 0.60, 0.30]
sizes = (np.array(shares) * 10_000).round().astype(int)
group = np.repeat(np.arange(4), sizes)
income = rng.lognormal(np.log(np.array(medians)[group]), np.array(sigmas)[group])
mu = income.mean()

# Selection weight per group -> probability of each person being picked
group_weight = np.array(${WEIGHT_LINE[method]}
p = group_weight[group]
p = p / p.sum()

# Draw 200 samples of size n (with replacement) and record each sample mean
n = ${n}
estimates = np.array([income[rng.choice(len(income), size=n, p=p)].mean() for _ in range(200)])

bias = estimates.mean() - mu
print(f"true mean mu:        {mu:,.0f} EUR")
print(f"mean of estimates:   {estimates.mean():,.0f} EUR")
print(f"bias:                {bias:+,.0f} EUR")
print(f"sd of estimates:     {estimates.std(ddof=1):,.0f} EUR")

plt.hist(estimates, bins=30, alpha=0.6, label="sample means")
plt.axvline(mu, color="grey", linestyle="--", label="true mean")
plt.axvline(estimates.mean(), color="C1", label="mean of estimates")
plt.xlabel("sample mean (EUR)")
plt.legend()
plt.show()
`;
