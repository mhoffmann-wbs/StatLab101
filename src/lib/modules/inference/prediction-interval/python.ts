export interface Params {
	n: number;
	seed: number;
	x0: number;
}

export const python = ({ n, seed, x0 }: Params) => `import numpy as np
import statsmodels.api as sm
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=${seed})
a, b, sigma = 2, 0.09, 2.5     # true line and noise (litres)
n = ${n}                       # observed days

def days(k):
    km = rng.uniform(40, 220, size=k)
    return km, a + b * km + rng.normal(0, sigma, size=k)

km, fuel = days(n)
model = sm.OLS(fuel, sm.add_constant(km)).fit()

# confidence band (mean_ci_*) and prediction band (obs_ci_*) on a grid
grid = np.linspace(0, 260, 131)
frame = model.get_prediction(sm.add_constant(grid)).summary_frame(alpha=0.05)

at = model.get_prediction(np.array([[1.0, ${x0}]])).summary_frame(alpha=0.05).iloc[0]
print(f"at ${x0} km: fit {at['mean']:.2f} l")
print(f"  confidence interval for the mean: {at['mean_ci_lower']:.2f} to {at['mean_ci_upper']:.2f} l")
print(f"  prediction interval for one day:  {at['obs_ci_lower']:.2f} to {at['obs_ci_upper']:.2f} l")

# check with 1,000 new days from the same model
km_new, fuel_new = days(1000)
new = model.get_prediction(sm.add_constant(km_new)).summary_frame(alpha=0.05)
in_pi = (fuel_new >= new["obs_ci_lower"]) & (fuel_new <= new["obs_ci_upper"])
in_ci = (fuel_new >= new["mean_ci_lower"]) & (fuel_new <= new["mean_ci_upper"])
print(f"new days inside the prediction band: {in_pi.mean():.1%}")
print(f"new days inside the confidence band: {in_ci.mean():.1%}")

plt.scatter(km, fuel, color="tab:blue", label="observed days")
plt.plot(grid, frame["mean"], color="black", label="fitted line")
plt.fill_between(grid, frame["mean_ci_lower"], frame["mean_ci_upper"], color="tab:blue", alpha=0.4, label="95 % confidence band")
plt.fill_between(grid, frame["obs_ci_lower"], frame["obs_ci_upper"], color="tab:orange", alpha=0.2, label="95 % prediction band")
plt.xlabel("distance per day (km)")
plt.ylabel("fuel used (litres)")
plt.legend()
plt.show()
`;
