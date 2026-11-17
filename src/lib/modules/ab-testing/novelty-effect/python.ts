export interface Params {
	longRun: number;
	novelty: number;
	halfLife: number;
	weekendEffect: 'same' | 'half' | 'none';
	days: number;
	seed: number;
}

const weekendFactor = { same: 1, half: 0.5, none: 0 } as const;

export const python = ({
	longRun,
	novelty,
	halfLife,
	weekendEffect,
	days,
	seed
}: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm

rng = np.random.default_rng(seed=${seed})

# --- Setup -------------------------------------------------------------
max_days = 42                 # simulate six weeks, then stop the test after \`stop_day\`
stop_day = ${days}
long_run = ${longRun}            # relative lift that stays (0.02 = +2 %)
novelty = ${novelty}             # extra relative lift on day 1, decays over time
half_life = ${halfLife}             # days until the novelty boost has halved
weekend_factor = ${weekendFactor[weekendEffect]}       # share of the long-run lift that exists on weekends
tau = half_life / np.log(2)

day = np.arange(1, max_days + 1)
weekend = (day - 1) % 7 >= 5          # day 1 is a Monday
n = np.where(weekend, 8000, 5000)     # visitors per day and group
p_a = np.where(weekend, 0.08, 0.10)   # baseline conversion rate
stays = long_run * np.where(weekend, weekend_factor, 1)
true_lift = stays + novelty * np.exp(-(day - 1) / tau)
p_b = p_a * (1 + true_lift)

# True long-run lift = traffic-weighted lift over a full week (what you want to know)
w = slice(0, 7)
long_run_true = (n[w] * p_a[w] * stays[w]).sum() / (n[w] * p_a[w]).sum()

# --- Simulate ----------------------------------------------------------
conv_a = rng.binomial(n, p_a)
conv_b = rng.binomial(n, p_b)

# Relative lift with a 95 % CI (unpooled standard error, divided by the baseline rate)
z_crit = norm.ppf(0.975)
def lift_ci(a, b, n_obs):
    pa, pb = a / n_obs, b / n_obs
    se = np.sqrt(pa * (1 - pa) / n_obs + pb * (1 - pb) / n_obs)
    return (pb - pa) / pa, (pb - pa - z_crit * se) / pa, (pb - pa + z_crit * se) / pa

daily, daily_lo, daily_hi = lift_ci(conv_a, conv_b, n)

# Cumulative estimate after every day: a traffic-weighted average of the daily effects
cum_n = n.cumsum()
cum, cum_lo, cum_hi = lift_ci(conv_a.cumsum(), conv_b.cumsum(), cum_n)

# --- Result at the stop day --------------------------------------------
i = stop_day - 1
pa, pb = conv_a[: i + 1].sum() / cum_n[i], conv_b[: i + 1].sum() / cum_n[i]
p_pool = (pa + pb) / 2
z = (pb - pa) / np.sqrt(p_pool * (1 - p_pool) * 2 / cum_n[i])
p_value = 2 * norm.sf(abs(z))
print(f"After {stop_day} days: estimated lift {cum[i]:+.1%} (95% CI {cum_lo[i]:+.1%} to {cum_hi[i]:+.1%}), p = {p_value:.4f}")
print(f"True long-run lift:   {long_run_true:+.1%}")
print(f"Overstatement:        {cum[i] - long_run_true:+.1%} points")
print(f"Weekend days in the test: {weekend[: i + 1].sum()} of {stop_day}")

# --- Plot --------------------------------------------------------------
fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(8, 7), sharex=True)
for d in day[weekend]:
    for ax in (ax1, ax2):
        ax.axvspan(d - 0.5, d + 0.5, color="grey", alpha=0.12, lw=0)
shown = day <= stop_day
ax1.errorbar(day[shown], daily[shown], yerr=[(daily - daily_lo)[shown], (daily_hi - daily)[shown]],
             fmt="o", ms=4, capsize=2, label="observed daily lift")
ax1.plot(day, true_lift, color="tab:orange", label="true daily lift")
ax1.axhline(long_run_true, color="black", ls="--", label="true long-run lift")
ax1.set_ylabel("relative lift")
ax1.legend()
ax2.plot(day[shown], cum[shown], label="cumulative estimate")
ax2.fill_between(day[shown], cum_lo[shown], cum_hi[shown], alpha=0.2)
ax2.axhline(long_run_true, color="black", ls="--", label="true long-run lift")
ax2.axvline(stop_day, color="grey", ls=":")
ax2.set_ylim(-0.1, 0.2)
ax2.set_xlabel("day (1 = Monday, grey = weekend)")
ax2.set_ylabel("cumulative relative lift")
ax2.legend()
plt.show()
`;
