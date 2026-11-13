export interface Params {
	rho: number;
	n: number;
	seed: number;
}

export const python = ({ rho, n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
import statsmodels.api as sm
from statsmodels.stats.outliers_influence import variance_inflation_factor

rng = np.random.default_rng(seed=${seed})
rho, n = ${rho}, ${n}                      # correlation of area and rooms, sample size
b0, b1, b2, sigma = 200, 8, 60, 120   # true model (unknown in real life)

def draw_sample():
    # Two independent standard normals -> rooms correlated with area (rho)
    z1, z2 = rng.standard_normal((2, n))
    area = 70 + 20 * z1                                   # m²
    rooms = 2.8 + 0.8 * (rho * z1 + np.sqrt(1 - rho**2) * z2)
    rent = b0 + b1 * area + b2 * rooms + rng.normal(0, sigma, n)
    return np.column_stack([area, rooms]), rent

# One sample: OLS fit, standard errors and VIF
X, rent = draw_sample()
fit = sm.OLS(rent, sm.add_constant(X)).fit()
print(fit.summary().tables[1])
print(f"R² = {fit.rsquared:.3f}")
print(f"VIF = {variance_inflation_factor(sm.add_constant(X), 1):.2f}")

# 200 samples: how much do the estimates (and the predictions) vary?
est, pred = [], []
for _ in range(200):
    X, rent = draw_sample()
    f = sm.OLS(rent, sm.add_constant(X)).fit()
    est.append(f.params[1:])
    pred.append(f.params @ [1, 70, 2.8])   # rent of a typical flat
est = np.array(est)
print(f"sd of b1-hat: {est[:, 0].std(ddof=1):.2f}   sd of b2-hat: {est[:, 1].std(ddof=1):.2f}")
print(f"b2-hat has the wrong sign in {(est[:, 1] < 0).mean():.0%} of the samples")
print(f"sd of the predicted rent (70 m², 2.8 rooms): {np.std(pred, ddof=1):.1f} €")

plt.scatter(est[:, 0], est[:, 1], alpha=0.4)
plt.scatter([b1], [b2], color="black", marker="x", label="true values")
plt.xlabel("b1-hat (€ per m²)")
plt.ylabel("b2-hat (€ per room)")
plt.legend()
plt.show()
`;
