export interface Params {
	points: { x: number; y: number }[];
	/** Minutes at which to predict the probability of buying. */
	at: number;
}

export const python = ({ points, at }: Params) => `import warnings
import numpy as np
import matplotlib.pyplot as plt
import statsmodels.api as sm

# The visitors currently shown: minutes on the site and whether they bought (1) or not (0)
x = np.array([${points.map((p) => p.x).join(', ')}])
y = np.array([${points.map((p) => p.y).join(', ')}])
at = ${at}   # minutes at which to predict

# Maximum likelihood fit: log(p / (1 - p)) = b0 + b1 * x
# Any warning is turned into an error, so perfect separation is caught below
try:
    with warnings.catch_warnings():
        warnings.simplefilter("error")
        model = sm.Logit(y, sm.add_constant(x)).fit(disp=0)
    b0, b1 = model.params
    se0, se1 = model.bse
    print(f"b0 = {b0:.3f} (SE {se0:.3f}), b1 = {b1:.3f} (SE {se1:.3f})")
    print(f"log-likelihood = {model.llf:.3f}")
    print(f"odds ratio per minute = {np.exp(b1):.3f}, per 5 minutes = {np.exp(5 * b1):.3f}")
    print(f"50 % point: x = {-b0 / b1:.2f} minutes")
    p_at = 1 / (1 + np.exp(-(b0 + b1 * at)))
    print(f"P(buy | {at} minutes) = {p_at:.3f}")
except Exception as err:
    model = None
    print("No finite best fit: the classes are perfectly separated (or there is only one class).")
    print("The maximum likelihood curve would turn into a step. Details:", type(err).__name__)

grid = np.linspace(0, 20, 200)
plt.scatter(x, y, alpha=0.7, label="visitors")
if model is not None:
    plt.plot(grid, 1 / (1 + np.exp(-(b0 + b1 * grid))), label="logistic fit")
plt.axhline(0.5, color="gray", linestyle=":")
plt.xlabel("Minutes on the site")
plt.ylabel("Probability of buying")
plt.legend()
plt.show()
`;
