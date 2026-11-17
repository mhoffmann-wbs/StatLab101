export interface Params {
	baseline: number;
	lift: number;
	visitors: number;
	experiments: number;
	seed: number;
}

export const python = ({
	baseline,
	lift,
	visitors,
	experiments,
	seed
}: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm

rng = np.random.default_rng(seed=${seed})
p_a = ${baseline}          # baseline conversion rate
true_lift = ${lift}        # true relative lift: p_b = p_a * (1 + lift)
n = ${visitors}            # visitors per group
alpha = 0.05
n_experiments = ${experiments}

p_b = p_a * (1 + true_lift)
conv_a = rng.binomial(n, p_a, size=n_experiments)
conv_b = rng.binomial(n, p_b, size=n_experiments)
pa_hat, pb_hat = conv_a / n, conv_b / n

# Pooled two-proportion z-test (two-sided), all experiments at once
p_pool = (conv_a + conv_b) / (2 * n)
se = np.sqrt(p_pool * (1 - p_pool) * 2 / n)
z = np.divide(pb_hat - pa_hat, se, out=np.zeros_like(se), where=se > 0)
p_values = 2 * norm.sf(np.abs(z))
significant = p_values < alpha

# Estimated relative lift of every experiment
est_lift = np.divide(pb_hat, pa_hat, out=np.full(n_experiments, np.nan), where=pa_hat > 0) - 1

winners = est_lift[significant]
print(f"Power (share significant):      {significant.mean():.1%}")
print(f"True lift:                      {true_lift:+.1%}")
if len(winners) > 0:
    avg_winner = np.abs(winners).mean()
    print(f"Average |lift| of significant:  {avg_winner:.1%}")
    if true_lift != 0:
        print(f"Exaggeration factor:            {avg_winner / true_lift:.2f}x")
    print(f"Significant with wrong sign:    {(winners < 0).mean():.1%}")

# Histogram of all estimated lifts, significant ones highlighted
bins = np.linspace(np.nanmin(est_lift), np.nanmax(est_lift), 41)
plt.hist(est_lift[~significant], bins=bins, color="lightgrey", label="not significant")
plt.hist(winners, bins=bins, color="tab:blue", label="significant")
plt.axvline(true_lift, color="black", linestyle="--", label="true lift")
if len(winners) > 0:
    plt.axvline(np.abs(winners).mean(), color="tab:blue", label="average |lift| of significant")
plt.xlabel("estimated relative lift")
plt.ylabel("experiments")
plt.legend()
plt.show()
`;
