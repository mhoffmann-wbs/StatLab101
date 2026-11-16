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

export interface HousesParams {
	/** x = living area (m²), y = price (k€). */
	points: { x: number; y: number }[];
	logY: boolean;
}

export const pythonHouses = ({ points, logY }: HousesParams) => `import numpy as np
import matplotlib.pyplot as plt
import statsmodels.api as sm

# Fixed dataset: living area (m²) and price (k€) of ${points.length} houses
size = np.array([${points.map((p) => p.x).join(', ')}])
price = np.array([${points.map((p) => p.y).join(', ')}])

log_y = ${logY ? 'True' : 'False'}  # True: model log(price) instead of price
y = np.log(price) if log_y else price

# Least squares on the chosen scale
model = sm.OLS(y, sm.add_constant(size)).fit()
b0, b1 = model.params
print(f"intercept b0 = {b0:.4f}, slope b1 = {b1:.5f}, R² = {model.rsquared:.3f}")

# Spread of the residuals for smaller vs. larger houses
small = size < np.median(size)
sd_small, sd_large = model.resid[small].std(ddof=1), model.resid[~small].std(ddof=1)
print(f"residual sd: smaller houses {sd_small:.3f}, larger houses {sd_large:.3f}, ratio {sd_large / sd_small:.2f}")
if log_y:
    print(f"each extra m² adds about {(np.exp(b1) - 1) * 100:.2f} % to the price")
else:
    print(f"each extra m² adds about {b1:.2f} k€ to the price")

grid = np.linspace(size.min(), size.max(), 100)
fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(6, 7), sharex=True)
ax1.scatter(size, y)
ax1.plot(grid, b0 + b1 * grid, color="orange", label="least squares")
ax1.set_ylabel("log(price)" if log_y else "price (k€)")
ax1.legend()
ax2.scatter(size, model.resid)
ax2.axhline(0, color="gray")
ax2.set_xlabel("living area (m²)")
ax2.set_ylabel("residual")
plt.show()
`;
