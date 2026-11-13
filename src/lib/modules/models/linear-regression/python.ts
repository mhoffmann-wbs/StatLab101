export interface Params {
	points: { x: number; y: number }[];
	/** The reader's own line, for comparison. */
	ownIntercept: number;
	ownSlope: number;
}

export const python = ({ points, ownIntercept, ownSlope }: Params) => `import numpy as np
import matplotlib.pyplot as plt
import statsmodels.api as sm

# The points currently shown: weekly advertising spend (k€) and weekly sales (k€)
x = np.array([${points.map((p) => p.x).join(', ')}])
y = np.array([${points.map((p) => p.y).join(', ')}])

# Least-squares line: y = b0 + b1 * x
model = sm.OLS(y, sm.add_constant(x)).fit()
b0, b1 = model.params
sse = np.sum(model.resid ** 2)  # sum of squared residuals
print(f"intercept b0 = {b0:.3f}, slope b1 = {b1:.3f}")
print(f"R² = {model.rsquared:.3f}, SSE = {sse:.2f}")

# Your own line: no line can have a smaller SSE than the least-squares line
own_b0, own_b1 = ${ownIntercept}, ${ownSlope}
own_sse = np.sum((y - (own_b0 + own_b1 * x)) ** 2)
print(f"your line: SSE = {own_sse:.2f}")

grid = np.linspace(0, 20, 100)
plt.scatter(x, y)
plt.plot(grid, b0 + b1 * grid, label="least squares")
plt.plot(grid, own_b0 + own_b1 * grid, linestyle="--", label="your line")
plt.xlabel("Advertising spend per week (k€)")
plt.ylabel("Sales per week (k€)")
plt.legend()
plt.show()
`;
