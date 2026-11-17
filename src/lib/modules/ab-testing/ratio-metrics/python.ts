export interface Params {
	meanSessions: number;
	kappa: number;
	users: number;
	experiments: number;
	seed: number;
}

export const python = ({
	meanSessions,
	kappa,
	users,
	experiments,
	seed
}: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm

rng = np.random.default_rng(seed=${seed})
n_users = ${users}            # users per group
mean_sessions = ${meanSessions}      # average sessions per user
kappa = ${kappa}              # Beta(a + b): small = users differ a lot, large = all alike
ctr = 0.10                    # same true click-through rate in A and B -> an A/A test
n_experiments = ${experiments}
alpha = 0.05

def simulate(shape):
    """Per-user sessions and clicks; the last axis is the users."""
    sessions = 1 + rng.poisson(mean_sessions - 1, size=shape)
    p_user = rng.beta(ctr * kappa, (1 - ctr) * kappa, size=shape)   # each user's own CTR
    clicks = rng.binomial(sessions, p_user)
    return clicks, sessions

def delta_se(clicks, sessions):
    """Delta-method SE of sum(clicks) / sum(sessions) from per-user totals."""
    n = clicks.shape[-1]
    r = clicks.sum(-1) / sessions.sum(-1)
    mx = sessions.mean(-1)
    var_y = clicks.var(-1, ddof=1)
    var_x = sessions.var(-1, ddof=1)
    cov_xy = ((clicks - clicks.mean(-1, keepdims=True)) *
              (sessions - mx[..., None])).sum(-1) / (n - 1)
    return np.sqrt((var_y - 2 * r * cov_xy + r**2 * var_x) / (n * mx**2))

clicks_a, sess_a = simulate((n_experiments, n_users))
clicks_b, sess_b = simulate((n_experiments, n_users))

r_a = clicks_a.sum(1) / sess_a.sum(1)
r_b = clicks_b.sum(1) / sess_b.sum(1)
diff = r_b - r_a

# Naive: treat every session as an independent Bernoulli trial (pooled two-proportion z-test)
n_a, n_b = sess_a.sum(1), sess_b.sum(1)
pooled = (clicks_a.sum(1) + clicks_b.sum(1)) / (n_a + n_b)
se_naive = np.sqrt(pooled * (1 - pooled) * (1 / n_a + 1 / n_b))
# Delta method: the unit is the user
se_delta = np.sqrt(delta_se(clicks_a, sess_a) ** 2 + delta_se(clicks_b, sess_b) ** 2)

p_naive = 2 * norm.sf(np.abs(diff / se_naive))
p_delta = 2 * norm.sf(np.abs(diff / se_delta))

print(f"False positives, naive (sessions as independent): {(p_naive < alpha).mean():.1%}")
print(f"False positives, delta method (users):            {(p_delta < alpha).mean():.1%}")
print(f"True SD of the difference:  {diff.std(ddof=1):.5f}")
print(f"Average naive SE:           {se_naive.mean():.5f}")
print(f"Average delta SE:           {se_delta.mean():.5f}")

plt.bar(["naive\\n(sessions)", "delta method\\n(users)"],
        [(p_naive < alpha).mean(), (p_delta < alpha).mean()],
        color=["tab:orange", "tab:blue"])
plt.axhline(alpha, linestyle="--", color="black", label="alpha = 0.05")
plt.ylabel("false-positive rate in A/A tests")
plt.legend()
plt.show()
`;
