import { MAX_DEGREE, TEST_N, X_MAX, Y_MAX, Y_MIN } from './data.ts';

export interface Params {
	degree: number;
	n: number;
	noise: number;
	seed: number;
}

export const python = ({ degree, n, noise, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=${seed})
n = ${n}                        # training points
noise = ${noise}                    # standard deviation of the noise (visitors per hour)
degree = ${degree}                    # degree of the polynomial to plot

def true_curve(x):
    # Smooth truth: upward trend plus one daily cycle
    return 60 + 2.5 * x + 30 * np.sin(2 * np.pi * x / ${X_MAX})

def simulate(size):
    # one random hour per equal slice of the day, so no two hours coincide
    x = (np.arange(size) + rng.random(size)) / size * ${X_MAX}
    return x, true_curve(x) + rng.normal(0, noise, size)  # visitors per hour

x_train, y_train = simulate(n)
x_test, y_test = simulate(${TEST_N})     # new data from the same process

def rmse(y, y_hat):
    return np.sqrt(np.mean((y - y_hat) ** 2))

# Polynomial.fit rescales x to [-1, 1] internally, so high degrees stay stable.
# np.polyfit works on the raw x values (0 to ${X_MAX}) and gets ill-conditioned quickly.
max_degree = min(${MAX_DEGREE}, n - 1)         # degree n - 1 already goes through every point
fits = [np.polynomial.Polynomial.fit(x_train, y_train, d) for d in range(max_degree + 1)]
train_err = [rmse(y_train, f(x_train)) for f in fits]
test_err = [rmse(y_test, f(x_test)) for f in fits]

degree = min(degree, max_degree)
print(f"Degree {degree}: training RMSE = {train_err[degree]:.2f}, test RMSE = {test_err[degree]:.2f}")
print(f"Lowest test error at degree {int(np.argmin(test_err))}")
print()
print("degree  training RMSE  test RMSE")
for d in range(max_degree + 1):
    print(f"{d:6d}  {train_err[d]:13.2f}  {test_err[d]:9.2f}")

fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(7, 8))
grid = np.linspace(0, ${X_MAX}, 300)
ax1.scatter(x_train, y_train, label="training data")
ax1.scatter(x_test, y_test, facecolors="none", edgecolors="orange", alpha=0.5, label="test data")
ax1.plot(grid, true_curve(grid), "--", color="grey", label="true curve")
ax1.plot(grid, fits[degree](grid), color="black", linewidth=2, label=f"degree {degree}")
ax1.set_ylim(${Y_MIN}, ${Y_MAX})            # high degrees shoot off; keep the view fixed
ax1.set_xlabel("Hour of the day")
ax1.set_ylabel("Visitors per hour")
ax1.legend()

degrees = np.arange(max_degree + 1)
ax2.plot(degrees, train_err, marker="o", label="training RMSE")
ax2.plot(degrees, test_err, marker="o", color="orange", label="test RMSE")
ax2.axvline(degree, linestyle="--", color="grey")
ax2.set_ylim(0, 3 * min(test_err))   # the test error of high degrees can be huge
ax2.set_xlabel("Degree of the polynomial")
ax2.set_ylabel("RMSE (visitors per hour)")
ax2.legend()
plt.tight_layout()
plt.show()
`;
