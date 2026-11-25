export interface Params {
	p1: number;
	p2: number;
	alpha: number;
	power: number;
	alternative: 'two-sided' | 'greater';
	nullVariance: 'pooled' | 'baseline';
	visitorsPerDay: number;
	groups: number;
	correction: 'bonferroni' | 'none';
	seed: number;
	valid: boolean;
}

const num = (v: number) => String(Number(v.toFixed(10)));

const groupsBlock = (
	groups: number,
	correction: 'bonferroni' | 'none'
) => `n_groups = ${groups}   # control A plus the variants; each variant is compared with A
bonferroni = ${correction === 'bonferroni' ? 'True' : 'False'}
alpha_test = alpha / (n_groups - 1) if bonferroni else alpha   # alpha per comparison
`;

export const python = ({
	p1,
	p2,
	alpha,
	power,
	alternative,
	nullVariance,
	visitorsPerDay,
	groups,
	correction,
	seed,
	valid
}: Params) =>
	!valid
		? `# Choose a baseline rate and an effect so that both rates lie strictly between 0 and 1.
`
		: `import numpy as np
from scipy.stats import norm

p1, p2 = ${num(p1)}, ${num(p2)}   # baseline rate and the rate you want to detect
alpha, power = ${alpha}, ${num(power)}
two_sided = ${alternative === 'two-sided' ? 'True' : 'False'}
visitors_per_day = ${visitorsPerDay}   # all groups together
${groupsBlock(groups, correction)}
# Sample size per group (normal approximation)
z_alpha = norm.ppf(1 - alpha_test / 2 if two_sided else 1 - alpha_test)
z_beta = norm.ppf(power)
${
	nullVariance === 'baseline'
		? `p0 = p1   # variance under H0 from the baseline rate only (as in Evan Miller's calculator)`
		: `p0 = (p1 + p2) / 2   # variance under H0 from the pooled rate`
}
numerator = z_alpha * np.sqrt(2 * p0 * (1 - p0)) + z_beta * np.sqrt(p1 * (1 - p1) + p2 * (1 - p2))
n = int(np.ceil((numerator / (p2 - p1)) ** 2))

print(f"Users per group: {n:,}")
print(f"Total users: {n_groups * n:,}")
print(f"Duration: {int(np.ceil(n_groups * n / visitors_per_day))} days")

# Check the power by simulation: how often does the pooled z-test find a variant different from A?
# (statsmodels' NormalIndPower uses Cohen's h and gives slightly different numbers.)
rng = np.random.default_rng(seed=${seed})
runs = 2000
a = rng.binomial(n, p1, size=runs)
b = rng.binomial(n, p2, size=runs)
pooled = (a + b) / (2 * n)
se = np.sqrt(pooled * (1 - pooled) * 2 / n)
z = (b / n - a / n) / se
significant = (np.abs(z) > z_alpha) if two_sided else (z > z_alpha)
print(f"Simulated power: {significant.mean():.1%} (target {power:.0%})")
`;

export interface MeansParams {
	mean: number;
	delta: number;
	sd: number;
	alpha: number;
	power: number;
	alternative: 'two-sided' | 'greater';
	visitorsPerDay: number;
	groups: number;
	correction: 'bonferroni' | 'none';
	valid: boolean;
}

export const pythonMeans = ({
	mean,
	delta,
	sd,
	alpha,
	power,
	alternative,
	visitorsPerDay,
	groups,
	correction,
	valid
}: MeansParams) =>
	!valid
		? `# Choose a standard deviation and an effect that are both greater than 0.
`
		: `import numpy as np
from scipy.stats import norm

mean = ${num(mean)}      # baseline revenue per user (EUR)
delta = ${num(delta)}    # minimum detectable effect (EUR per user)
sd = ${num(sd)}          # standard deviation of revenue per user (EUR)
alpha, power = ${alpha}, ${num(power)}
two_sided = ${alternative === 'two-sided' ? 'True' : 'False'}
visitors_per_day = ${visitorsPerDay}   # all groups together
${groupsBlock(groups, correction)}
# Sample size per group: n = 2 (z_alpha + z_beta)^2 sigma^2 / delta^2
z_alpha = norm.ppf(1 - alpha_test / 2 if two_sided else 1 - alpha_test)
z_beta = norm.ppf(power)
n = int(np.ceil(2 * ((z_alpha + z_beta) * sd / delta) ** 2))

print(f"Baseline {mean:.2f} EUR -> {mean + delta:.2f} EUR per user")
print(f"Users per group: {n:,}")
print(f"Total users: {n_groups * n:,}")
print(f"Duration: {int(np.ceil(n_groups * n / visitors_per_day))} days")

# Power at this n (normal approximation)
shift = delta / sd * np.sqrt(n / 2)
power_at_n = norm.cdf(shift - z_alpha) + (norm.cdf(-shift - z_alpha) if two_sided else 0)
print(f"Power at this n: {power_at_n:.1%}")

# Halving the effect needs about four times the users:
n_half = int(np.ceil(2 * ((z_alpha + z_beta) * sd / (delta / 2)) ** 2))
print(f"For half the effect: {n_half:,} per group ({n_half / n:.1f}x)")
`;
