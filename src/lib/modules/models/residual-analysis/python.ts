export interface Params {
	points: { x: number; y: number }[];
	pattern: 'linear' | 'curved' | 'spread' | 'outlier';
	quadratic: boolean;
}

const patternText = {
	linear: 'linear (good fit)',
	curved: 'curved',
	spread: 'spreading out (heteroscedastic)',
	outlier: 'one outlier'
};

export const python = ({ points, pattern, quadratic }: Params) => `import numpy as np
import matplotlib.pyplot as plt
import statsmodels.api as sm

# Simulated data (pattern: ${patternText[pattern]}): machine runtime (hours) and energy use (kWh)
x = np.array([${points.map((p) => p.x).join(', ')}])
y = np.array([${points.map((p) => p.y).join(', ')}])

# Design matrix: constant + x${quadratic ? ' + x squared' : ''}
X = sm.add_constant(${quadratic ? 'np.column_stack([x, x**2])' : 'x'})
model = sm.OLS(y, X).fit()
print(f"R-squared = {model.rsquared:.3f}")
print(f"Residual standard error = {np.sqrt(model.scale):.2f} kWh")

# Residuals e_i = y_i - fitted value
fitted = model.fittedvalues
resid = model.resid

fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(7, 7), sharex=True)
order = np.argsort(x)
ax1.scatter(x, y)
ax1.plot(x[order], fitted[order], color="orange")
ax1.set_ylabel("Energy use (kWh)")

# Residual plot: look for patterns, not just for small values
ax2.scatter(x, resid)
ax2.axhline(0, linestyle="--", color="grey")
ax2.set_xlabel("Runtime (hours)")
ax2.set_ylabel("Residual (kWh)")
plt.show()
`;
