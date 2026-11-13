export interface Params {
	mu: number;
	sd: number;
	n: number;
	alpha: number;
	alternative: 'two-sided' | 'less';
	seed: number;
}

export const python = ({ mu, sd, n, alpha, alternative, seed }: Params) => `import numpy as np
from scipy import stats

mu0 = 500          # claimed mean weight (H0: mu = 500)
true_mu = ${mu}     # true mean, known only to us, not to the test
sigma = ${sd}         # standard deviation of the loaves
n = ${n}            # number of loaves weighed
alpha = ${alpha}
alternative = "${alternative}"

# Weigh n loaves (seeded sample)
rng = np.random.default_rng(seed=${seed})
x = rng.normal(true_mu, sigma, n)

# One-sample t-test of H0: mu = 500
res = stats.ttest_1samp(x, mu0, alternative=alternative)
xbar, s = x.mean(), x.std(ddof=1)
print(f"mean = {xbar:.2f} g, s = {s:.2f} g, n = {n}")
print(f"t = {res.statistic:.3f}, df = {res.df:.0f}, p = {res.pvalue:.4f}")
print("Reject H0" if res.pvalue < alpha else "Do not reject H0", f"at alpha = {alpha}")

# Confidence interval for mu (two-sided, level 1 - alpha)
ci = stats.ttest_1samp(x, mu0).confidence_interval(1 - alpha)
print(f"{1 - alpha:.0%} CI for mu: [{ci.low:.2f}, {ci.high:.2f}] g")

# Truth check: we know the truth because we chose it
h1_true = true_mu != mu0 if alternative == "two-sided" else true_mu < mu0
rejected = res.pvalue < alpha
if rejected and not h1_true:
    print("Type I error (false alarm)")
elif not rejected and h1_true:
    print("Type II error (missed difference)")
else:
    print("Correct decision")
`;
