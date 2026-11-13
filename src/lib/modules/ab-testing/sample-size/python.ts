export interface Params {
	p1: number;
	p2: number;
	alpha: number;
	power: number;
	alternative: 'two-sided' | 'greater';
	visitorsPerDay: number;
	seed: number;
	valid: boolean;
}

const num = (v: number) => String(Number(v.toFixed(10)));

export const python = ({
	p1,
	p2,
	alpha,
	power,
	alternative,
	visitorsPerDay,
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
visitors_per_day = ${visitorsPerDay}   # both groups together

# Sample size per group (normal approximation, pooled variance under H0)
z_alpha = norm.ppf(1 - alpha / 2 if two_sided else 1 - alpha)
z_beta = norm.ppf(power)
p_bar = (p1 + p2) / 2
numerator = z_alpha * np.sqrt(2 * p_bar * (1 - p_bar)) + z_beta * np.sqrt(p1 * (1 - p1) + p2 * (1 - p2))
n = int(np.ceil((numerator / (p2 - p1)) ** 2))

print(f"Users per group: {n:,}")
print(f"Total users: {2 * n:,}")
print(f"Duration: {int(np.ceil(2 * n / visitors_per_day))} days")

# Check the power by simulation: how often is the test significant?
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
