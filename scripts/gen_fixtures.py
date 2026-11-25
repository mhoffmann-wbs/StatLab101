"""Generate reference values for the TypeScript statistics core (src/lib/stats).

Run with:  .venv/bin/python scripts/gen_fixtures.py
Writes:    src/lib/stats/__fixtures__/scipy.json
"""

import json
import math
from fractions import Fraction
from pathlib import Path

import numpy as np
from scipy import integrate, stats

OUT = Path(__file__).resolve().parent.parent / "src/lib/stats/__fixtures__/scipy.json"
ALTERNATIVES = ["two-sided", "greater", "less"]


def f(x):
    """JSON-friendly float (keeps inf as a string the tests understand)."""
    x = float(x)
    if np.isinf(x):
        return "Infinity" if x > 0 else "-Infinity"
    return x


def p_value(stat, dist, alternative):
    if alternative == "greater":
        return dist.sf(stat)
    if alternative == "less":
        return dist.cdf(stat)
    return min(1.0, 2 * min(dist.sf(stat), dist.cdf(stat)))


fx = {}

fx["normal"] = [
    {"mu": mu, "sigma": s, "x": x, "pdf": f(stats.norm.pdf(x, mu, s)),
     "cdf": f(stats.norm.cdf(x, mu, s)), "sf": f(stats.norm.sf(x, mu, s))}
    for mu, s in [(0, 1), (100, 15)]
    for x in [mu - 9 * s, mu - 3.3 * s, mu - 1 * s, mu, mu + 0.25 * s, mu + 1.96 * s, mu + 4.99 * s, mu - 5.01 * s, mu + 6 * s, mu + 12 * s]
]
fx["normalQuantile"] = [
    {"p": p, "q": f(stats.norm.ppf(p))}
    for p in [1e-12, 1e-6, 0.001, 0.02, 0.025, 0.1, 0.5, 0.8, 0.95, 0.975, 0.999, 1 - 1e-9]
]

fx["t"] = [
    {"df": df, "x": x, "pdf": f(stats.t.pdf(x, df)), "cdf": f(stats.t.cdf(x, df)), "sf": f(stats.t.sf(x, df))}
    for df in [1, 2.5, 5, 30, 1000]
    for x in [-8, -2.1, -0.3, 0, 0.7, 1.96, 4, 25]
]
fx["tQuantile"] = [
    {"df": df, "p": p, "q": f(stats.t.ppf(p, df))}
    for df in [1, 3, 10, 57.3, 500]
    for p in [0.0005, 0.025, 0.1, 0.5, 0.9, 0.975, 0.9995]
]

fx["chi2"] = [
    {"df": df, "x": x, "pdf": f(stats.chi2.pdf(x, df)), "cdf": f(stats.chi2.cdf(x, df)), "sf": f(stats.chi2.sf(x, df))}
    for df in [1, 2, 3, 7, 40]
    for x in [0.01, 0.5, 1, 3.84, 10, 30, 90]
]
fx["chi2Quantile"] = [
    {"df": df, "p": p, "q": f(stats.chi2.ppf(p, df))}
    for df in [1, 2, 4, 15, 100]
    for p in [0.001, 0.05, 0.5, 0.95, 0.999]
]

fx["binomial"] = [
    {"n": n, "p": p, "k": k, "pmf": f(stats.binom.pmf(k, n, p)), "cdf": f(stats.binom.cdf(k, n, p)), "sf": f(stats.binom.sf(k, n, p))}
    for n, p in [(10, 0.5), (20, 0.1), (1000, 0.03), (5000, 0.5)]
    for k in sorted({0, 1, int(n * p) - 3, int(n * p), int(n * p) + 5, n - 1})
    if 0 <= k <= n
]
fx["poisson"] = [
    {"lambda": lam, "k": k, "pmf": f(stats.poisson.pmf(k, lam)), "cdf": f(stats.poisson.cdf(k, lam)), "sf": f(stats.poisson.sf(k, lam))}
    for lam in [0.5, 4, 37.5]
    for k in [0, 1, 3, 10, 40, 80]
]

rng = np.random.default_rng(2026)
samples = [
    [3.0, 1.0, 4.0, 1.0, 5.0, 9.0, 2.0, 6.0],
    list(np.round(rng.normal(50, 10, 25), 3)),
    list(np.round(rng.exponential(2.0, 40), 3)),
]
fx["descriptive"] = [
    {"values": [float(v) for v in xs], "mean": f(np.mean(xs)), "var": f(np.var(xs, ddof=1)),
     "varPop": f(np.var(xs)), "sd": f(np.std(xs, ddof=1)), "median": f(np.median(xs)),
     "q10": f(np.quantile(xs, 0.1)), "q25": f(np.quantile(xs, 0.25)), "q75": f(np.quantile(xs, 0.75))}
    for xs in samples
]

# Gaussian KDE: scipy scales the bandwidth factor by the sample sd (ddof=1), so bw_method = h / sd gives bandwidth h.
fx["kde"] = []
for xs in samples:
    xs = np.asarray(xs)
    sd = np.std(xs, ddof=1)
    scott = stats.gaussian_kde(xs).factor * sd
    q25, q75 = np.quantile(xs, [0.25, 0.75])
    for h in [scott, 0.5 * sd]:
        at = list(np.linspace(xs.min() - sd, xs.max() + sd, 5))
        fx["kde"].append({"values": [float(v) for v in xs], "h": f(h), "at": [f(a) for a in at],
                          "density": [f(d) for d in stats.gaussian_kde(xs, bw_method=h / sd)(at)],
                          "scott": f(scott), "fd": f(2 * (q75 - q25) * len(xs) ** (-1 / 3))})

# Normal Q-Q plot: plotting positions (i - 0.5) / n, reference line through the quartiles (like R's qqline).
fx["normalQQ"] = []
for xs in samples:
    xs = np.sort(np.asarray(xs))
    n = len(xs)
    theo = stats.norm.ppf((np.arange(1, n + 1) - 0.5) / n)
    q1, q3 = np.quantile(xs, [0.25, 0.75])
    z1, z3 = stats.norm.ppf([0.25, 0.75])
    slope = (q3 - q1) / (z3 - z1)
    fx["normalQQ"].append({"values": [float(v) for v in xs[::-1]], "theoretical": [f(t) for t in theo],
                           "sample": [f(v) for v in xs], "slope": f(slope), "intercept": f(q1 - slope * z1)})

# Percentile interval of given bootstrap replicates (deterministic part of the bootstrap).
fx["percentileInterval"] = [
    {"values": [float(v) for v in xs], "confidence": c,
     "ci": [f(np.percentile(xs, 50 * (1 - c))), f(np.percentile(xs, 50 * (1 + c)))]}
    for xs in samples for c in (0.9, 0.95)
]

# Exact permutation tests on small groups (all splits); the JS test runs a seeded randomised version.
fx["permutation"] = []
for a, b in [([12.1, 9.8, 11.4, 10.2, 13.0], [13.5, 12.2, 14.8, 11.9, 15.1, 13.3]),
             ([3.0, 5.0, 4.0, 6.0, 2.0, 5.5], [4.5, 6.5, 5.0, 7.0, 3.5, 6.0])]:
    for alt in ALTERNATIVES:
        r = stats.permutation_test((a, b), lambda x, y: np.mean(y) - np.mean(x), permutation_type="independent",
                                   alternative=alt, n_resamples=np.inf)
        fx["permutation"].append({"a": a, "b": b, "alternative": alt, "observed": f(r.statistic),
                                  "pValue": f(r.pvalue)})

# Multiple-testing corrections. Holm written out by hand (step-down, running maximum).
def holm(ps):
    ps = np.asarray(ps); m = len(ps); order = np.argsort(ps)
    adj = np.empty(m); running = 0.0
    for k, i in enumerate(order):
        running = max(running, min(1.0, (m - k) * ps[i])); adj[i] = running
    return adj
fx["multiple"] = []
for ps in [[0.01, 0.04, 0.03, 0.005, 0.2], [0.001, 0.008, 0.039, 0.041, 0.042, 0.06, 0.074, 0.205, 0.212, 0.216],
           [0.5, 0.5, 0.01, 0.9]]:
    fx["multiple"].append({"p": ps, "bonferroni": [f(min(1, p * len(ps))) for p in ps],
                           "holm": [f(v) for v in holm(ps)],
                           "bh": [f(v) for v in stats.false_discovery_control(ps, method="bh")]})

# Exponential and beta distributions.
fx["exponential"] = [{"rate": r, "x": x, "pdf": f(stats.expon.pdf(x, scale=1 / r)), "cdf": f(stats.expon.cdf(x, scale=1 / r)),
                      "sf": f(stats.expon.sf(x, scale=1 / r)), "q": q, "quantile": f(stats.expon.ppf(q, scale=1 / r))}
                     for r, x, q in [(0.5, 1.3, 0.1), (2.0, 0.25, 0.5), (1 / 30, 45.0, 0.95), (4.0, 3.0, 0.999)]]
fx["beta"] = [{"a": a, "b": b, "x": x, "pdf": f(stats.beta.pdf(x, a, b)), "cdf": f(stats.beta.cdf(x, a, b)),
               "sf": f(stats.beta.sf(x, a, b)), "q": q, "quantile": f(stats.beta.ppf(q, a, b)),
               "mean": f(stats.beta.mean(a, b)), "sd": f(stats.beta.std(a, b))}
              for a, b, x, q in [(1, 1, 0.3, 0.2), (2, 5, 0.25, 0.5), (121, 881, 0.12, 0.025), (0.5, 0.5, 0.9, 0.975),
                                 (501, 4501, 0.1, 0.9)]]

# Discrete expected value and variance (scipy rv_discrete).
fx["discreteMoments"] = []
for xs, ps in [([1, 2, 3, 4, 5, 6], [1 / 6] * 6), ([0, 10, 100], [0.7, 0.25, 0.05]), ([-2, 0, 3], [0.2, 0.5, 0.3])]:
    d = stats.rv_discrete(values=(xs, ps))
    fx["discreteMoments"].append({"values": xs, "probs": ps, "mean": f(d.mean()), "variance": f(d.var()), "sd": f(d.std())})

# P(p_B > p_A) for Beta posteriors by numerical integration.
from scipy import integrate
fx["probBGreaterA"] = []
for aA, bA, aB, bB in [(11, 91, 15, 87), (121, 881, 151, 851), (2, 2, 3, 1), (501, 4501, 541, 4461), (1, 1, 1, 1)]:
    val, _ = integrate.quad(lambda x: stats.beta.pdf(x, aB, bB) * stats.beta.cdf(x, aA, bA), 0, 1, limit=500, points=[aB / (aB + bB)])
    fx["probBGreaterA"].append({"aA": aA, "bA": bA, "aB": aB, "bB": bB, "p": f(val)})

# Chi-square goodness of fit (sample ratio mismatch).
fx["goodnessOfFit"] = []
for obs, probs in [([5100, 4900], [0.5, 0.5]), ([50550, 49450], [0.5, 0.5]), ([3010, 2950, 3200], [1, 1, 1]), ([90, 10], [0.8, 0.2])]:
    exp = np.array(probs) / np.sum(probs) * np.sum(obs)
    r = stats.chisquare(obs, exp)
    fx["goodnessOfFit"].append({"observed": obs, "probs": probs, "statistic": f(r.statistic), "pValue": f(r.pvalue)})

# Funnel limits (normal approximation) and effect sizes.
fx["funnel"] = [{"p0": p0, "n": n, "confidence": c,
                 "limits": [f(max(0, p0 - stats.norm.ppf(1 - (1 - c) / 2) * np.sqrt(p0 * (1 - p0) / n))),
                            f(min(1, p0 + stats.norm.ppf(1 - (1 - c) / 2) * np.sqrt(p0 * (1 - p0) / n)))]}
                for p0, n, c in [(0.1, 100, 0.95), (0.1, 10, 0.95), (0.03, 5000, 0.998), (0.5, 40, 0.9)]]
fx["effectSize"] = []
for a, b in [([3.1, 2.4, 4.0, 3.6, 2.9], [3.9, 4.4, 3.5, 5.1, 4.2, 4.8]), (list(np.round(rng.normal(10, 2, 30), 3)), list(np.round(rng.normal(11, 2, 25), 3)))]:
    na, nb = len(a), len(b)
    sp = np.sqrt(((na - 1) * np.var(a, ddof=1) + (nb - 1) * np.var(b, ddof=1)) / (na + nb - 2))
    d = (np.mean(b) - np.mean(a)) / sp
    fx["effectSize"].append({"a": a, "b": b, "d": f(d), "overlap": f(2 * stats.norm.cdf(-abs(d) / 2)),
                             "superiority": f(stats.norm.cdf(d / np.sqrt(2))), "u3": f(stats.norm.cdf(d))})

# Logistic regression (statsmodels Logit, Newton) and polynomial fits (numpy.polyfit).
import statsmodels.api as sm
fx["logistic"] = []
for xs, ys in [([0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0], [0, 0, 1, 0, 0, 1, 1, 0, 1, 1]),
               (list(np.round(rng.normal(0, 1, 60), 3)), None)]:
    xs = np.asarray(xs)
    if ys is None:
        ys = (rng.random(len(xs)) < 1 / (1 + np.exp(-(0.4 + 1.3 * xs)))).astype(int)
    m = sm.Logit(np.asarray(ys), sm.add_constant(xs)).fit(disp=0, method="newton", tol=1e-12)
    fx["logistic"].append({"x": [float(v) for v in xs], "y": [int(v) for v in ys], "coef": [f(v) for v in m.params],
                           "se": [f(v) for v in m.bse], "logLik": f(m.llf)})
fx["polyfit"] = []
px = np.round(np.sort(rng.uniform(0, 10, 25)), 3)
py = np.round(np.sin(px) + 0.3 * rng.normal(size=25), 3)
for deg in [1, 3, 8, 12]:
    # Polynomial.fit maps x to [-1, 1] first; raw-power np.polyfit is too ill-conditioned at degree 12.
    poly = np.polynomial.Polynomial.fit(px, py, deg)
    at = list(np.linspace(px.min(), px.max(), 7))
    fx["polyfit"].append({"x": [float(v) for v in px], "y": [float(v) for v in py], "degree": deg,
                          "at": [f(a) for a in at], "fitted": [f(v) for v in poly(np.asarray(at))],
                          "rss": f(np.sum((py - poly(px)) ** 2))})

# Two-proportion z-test (pooled SE for z, unpooled Wald CI), written out from the textbook formulas.
fx["twoProportion"] = []
for xa, na, xb, nb in [(120, 1000, 150, 1000), (45, 500, 38, 480), (2010, 20000, 2105, 20000), (3, 40, 9, 41)]:
    pa, pb = xa / na, xb / nb
    pool = (xa + xb) / (na + nb)
    se0 = np.sqrt(pool * (1 - pool) * (1 / na + 1 / nb))
    se1 = np.sqrt(pa * (1 - pa) / na + pb * (1 - pb) / nb)
    z = (pb - pa) / se0
    zc = stats.norm.ppf(0.975)
    for alt in ALTERNATIVES:
        fx["twoProportion"].append({
            "successesA": xa, "nA": na, "successesB": xb, "nB": nb, "alternative": alt,
            "z": f(z), "pValue": f(p_value(z, stats.norm, alt)),
            "ci": [f(pb - pa - zc * se1), f(pb - pa + zc * se1)],
        })
    # Cross-check: the two-sided z-test equals the chi-square test without continuity correction.
    chi2, p, _, _ = stats.chi2_contingency([[xa, na - xa], [xb, nb - xb]], correction=False)
    assert np.isclose(chi2, z * z) and np.isclose(p, p_value(z, stats.norm, "two-sided"))

# Two-sample t-tests from summary statistics (B − A).
fx["twoSampleT"] = []
for a, b in [((10.0, 2.0, 30), (11.2, 2.5, 35)), ((52.1, 30.4, 400), (55.9, 41.0, 410)), ((5.0, 1.0, 8), (4.1, 3.0, 6))]:
    for equal_var in [False, True]:
        for alt in ALTERNATIVES:
            res = stats.ttest_ind_from_stats(b[0], b[1], b[2], a[0], a[1], a[2], equal_var=equal_var, alternative=alt)
            va, vb = a[1] ** 2 / a[2], b[1] ** 2 / b[2]
            if equal_var:
                df = a[2] + b[2] - 2
                se = np.sqrt(((a[2] - 1) * a[1] ** 2 + (b[2] - 1) * b[1] ** 2) / df * (1 / a[2] + 1 / b[2]))
            else:
                se = np.sqrt(va + vb)
                df = (va + vb) ** 2 / (va ** 2 / (a[2] - 1) + vb ** 2 / (b[2] - 1))
            tc = stats.t.ppf(0.975, df)
            d = b[0] - a[0]
            fx["twoSampleT"].append({
                "a": {"mean": a[0], "sd": a[1], "n": a[2]}, "b": {"mean": b[0], "sd": b[1], "n": b[2]},
                "equalVar": equal_var, "alternative": alt,
                "t": f(res.statistic), "pValue": f(res.pvalue), "df": f(df), "ci": [f(d - tc * se), f(d + tc * se)],
            })

fx["oneSampleT"] = []
for xs, mu0 in [(samples[1], 48.0), (samples[2], 2.0)]:
    for alt in ALTERNATIVES:
        res = stats.ttest_1samp(xs, mu0, alternative=alt)
        ci = stats.ttest_1samp(xs, mu0).confidence_interval(0.95)
        fx["oneSampleT"].append({
            "values": [float(v) for v in xs], "mu0": mu0, "alternative": alt,
            "t": f(res.statistic), "pValue": f(res.pvalue), "ci": [f(ci.low - mu0), f(ci.high - mu0)],
            "meanCI": [f(ci.low), f(ci.high)],
        })

fx["chiSquareTest"] = []
for table in [[[120, 880], [150, 850]], [[30, 70], [45, 55], [25, 75]], [[10, 20, 30], [6, 9, 17], [12, 30, 2]]]:
    chi2, p, dof, expected = stats.chi2_contingency(table, correction=False)
    fx["chiSquareTest"].append({"observed": table, "statistic": f(chi2), "df": int(dof), "pValue": f(p),
                                "expected": [[f(e) for e in row] for row in expected]})

# Wilson interval (statsmodels' proportion_confint(method="wilson") uses the same formula).
fx["wilson"] = []
for x, n in [(0, 10), (3, 10), (50, 100), (999, 1000)]:
    z = stats.norm.ppf(0.975)
    p = x / n
    centre = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z / (1 + z * z / n) * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    fx["wilson"].append({"successes": x, "n": n, "ci": [f(centre - half), f(centre + half)]})

# Power / sample size for two proportions (normal approximation). The null variance uses the pooled
# rate, or the baseline rate only (as in Evan Miller's calculator).
fx["powerTwoProportions"] = []
for p1, p2, alpha, alt, power, null_var in [(0.10, 0.12, 0.05, "two-sided", 0.8, "pooled"),
                                            (0.05, 0.055, 0.05, "two-sided", 0.9, "pooled"),
                                            (0.30, 0.25, 0.01, "two-sided", 0.8, "pooled"),
                                            (0.10, 0.12, 0.05, "greater", 0.8, "pooled"),
                                            (0.02, 0.024, 0.05, "two-sided", 0.8, "baseline"),
                                            (0.30, 0.25, 0.01, "two-sided", 0.8, "baseline"),
                                            (0.10, 0.12, 0.05, "greater", 0.9, "baseline")]:
    za = stats.norm.ppf(1 - (alpha / 2 if alt == "two-sided" else alpha))
    zb = stats.norm.ppf(power)
    p0 = p1 if null_var == "baseline" else (p1 + p2) / 2
    sd0, sd1 = np.sqrt(2 * p0 * (1 - p0)), np.sqrt(p1 * (1 - p1) + p2 * (1 - p2))
    n = int(np.ceil(((za * sd0 + zb * sd1) / (p2 - p1)) ** 2))
    pw = stats.norm.cdf((abs(p2 - p1) * np.sqrt(n) - za * sd0) / sd1)
    if alt == "two-sided":
        pw += stats.norm.cdf((-abs(p2 - p1) * np.sqrt(n) - za * sd0) / sd1)
    fx["powerTwoProportions"].append({"p1": p1, "p2": p2, "alpha": alpha, "alternative": alt, "power": power,
                                      "nullVariance": null_var, "n": n, "achievedPower": f(pw)})

# Birthday problem, exact with integer arithmetic.
fx["birthday"] = []
for n, d in [(1, 365), (2, 365), (10, 365), (23, 365), (50, 365), (70, 365), (366, 365), (5, 12), (40, 1000)]:
    no_match = Fraction(math.perm(d, n), d ** n) if n <= d else Fraction(0)
    you = 1 - Fraction(d - 1, d) ** (n - 1) if n >= 2 else Fraction(0)
    fx["birthday"].append({"n": n, "days": d, "p": f(float(1 - no_match)), "pYou": f(float(you))})

# Significance filter (type M / S), by numerical integration over est ~ N(effect, se²).
fx["significanceFilter"] = []
for effect, se, alpha in [(0.5, 1.0, 0.05), (2.8, 1.0, 0.05), (-0.004, 0.003, 0.05), (1.0, 0.5, 0.01), (0.1, 1.0, 0.05)]:
    c = stats.norm.ppf(1 - alpha / 2) * se
    dist = stats.norm(abs(effect), se)
    up, lo = dist.sf(c), dist.cdf(-c)
    abs_sig = (integrate.quad(lambda x: x * dist.pdf(x), c, np.inf, epsabs=1e-14, epsrel=1e-12)[0]
               - integrate.quad(lambda x: x * dist.pdf(x), -np.inf, -c, epsabs=1e-14, epsrel=1e-12)[0])
    fx["significanceFilter"].append({"effect": effect, "se": se, "alpha": alpha, "power": f(up + lo),
                                     "typeS": f(lo / (up + lo)), "meanSignificant": f(abs_sig / (up + lo)),
                                     "exaggeration": f(abs_sig / (up + lo) / abs(effect))})

# Group-sequential crossing probabilities via the multivariate normal cdf of (Z_1 … Z_K):
# corr(Z_i, Z_j) = sqrt(t_i / t_j), E[Z_k] = drift·sqrt(t_k).
fx["boundaryCrossing"] = []
for bounds, drift in [([2.178, 2.178], 0.0), ([2.413] * 5, 0.0), ([4.562, 3.226, 2.634, 2.281, 2.040], 0.0),
                      ([2.413] * 5, 2.8), ([3.0, 2.5, 2.0], 1.5)]:
    K = len(bounds)
    t = np.arange(1, K + 1) / K
    cross = []
    prev_no_cross = 1.0
    for k in range(1, K + 1):
        cov = np.sqrt(np.minimum.outer(t[:k], t[:k]) / np.maximum.outer(t[:k], t[:k]))
        b = np.array(bounds[:k])
        mvn = stats.multivariate_normal(mean=drift * np.sqrt(t[:k]), cov=cov, maxpts=2_000_000 * k,
                                        abseps=1e-9, releps=1e-9)
        no_cross = mvn.cdf(b, lower_limit=-b)
        cross.append(prev_no_cross - no_cross)
        prev_no_cross = no_cross
    fx["boundaryCrossing"].append({"bounds": bounds, "drift": drift, "byLook": [f(c) for c in cross],
                                   "total": f(1 - prev_no_cross)})

# CUPED and delta-method ratio metric on fixed random data.
rng_fx = np.random.default_rng(7)
pre = rng_fx.gamma(2.0, 10.0, size=60)
post = 5 + 0.8 * pre + rng_fx.normal(0, 6, size=60)
theta = np.cov(pre, post, ddof=1)[0, 1] / np.var(pre, ddof=1)
fx["cuped"] = {"x": [float(v) for v in pre], "y": [float(v) for v in post], "theta": f(theta),
               "adjusted": [f(v) for v in post - theta * (pre - pre.mean())],
               "varianceReduction": f(np.corrcoef(pre, post)[0, 1] ** 2)}
sessions = rng_fx.poisson(3.0, size=80) + 1
clicks = rng_fx.binomial(sessions * 4, 0.1)
r = clicks.sum() / sessions.sum()
n_u, mx = len(sessions), sessions.mean()
var_r = (np.var(clicks, ddof=1) - 2 * r * np.cov(sessions, clicks, ddof=1)[0, 1] + r * r * np.var(sessions, ddof=1)) / (n_u * mx * mx)
fx["ratioMetric"] = {"numerator": [int(v) for v in clicks], "denominator": [int(v) for v in sessions],
                     "ratio": f(r), "se": f(np.sqrt(var_r))}

fx["skewness"] = [{"values": [float(v) for v in xs], "skew": f(stats.skew(xs))} for xs in samples[:3]]

# Geometric (trials up to the first success) and log-normal.
fx["geometric"] = [
    {"p": pp, "k": k, "pmf": f(stats.geom.pmf(k, pp)), "cdf": f(stats.geom.cdf(k, pp)), "sf": f(stats.geom.sf(k, pp)),
     "mean": f(stats.geom.mean(pp)), "sd": f(stats.geom.std(pp))}
    for pp in [0.5, 1 / 6, 0.02] for k in [0, 1, 2, 5, 40, 400]
]
fx["logNormal"] = [
    {"mu": mu, "sigma": sg, "x": x, "pdf": f(stats.lognorm.pdf(x, sg, scale=np.exp(mu))),
     "cdf": f(stats.lognorm.cdf(x, sg, scale=np.exp(mu))), "sf": f(stats.lognorm.sf(x, sg, scale=np.exp(mu))),
     "mean": f(stats.lognorm.mean(sg, scale=np.exp(mu))), "sd": f(stats.lognorm.std(sg, scale=np.exp(mu)))}
    for mu, sg in [(0.0, 1.0), (3.5, 0.6)] for x in [0.05, 1.0, 2.5, 33.0, 200.0]
]
fx["logNormalQuantile"] = [{"mu": 3.5, "sigma": 0.6, "p": q, "x": f(stats.lognorm.ppf(q, 0.6, scale=np.exp(3.5)))}
                           for q in [0.001, 0.25, 0.5, 0.9, 0.999]]

# Log-likelihoods via scipy's logpdf / logpmf.
ll_x = [float(v) for v in samples[1][:15]]
fx["logLikelihood"] = {
    "x": ll_x,
    "normal": [{"mu": mu, "sigma": sg, "ll": f(stats.norm.logpdf(ll_x, mu, sg).sum())} for mu, sg in [(50, 10), (45, 3)]],
    "bernoulli": [{"k": k, "n": n, "p": pp, "ll": f(stats.binom.logpmf(k, n, pp) - math.log(math.comb(n, k)))}
                  for k, n, pp in [(7, 20, 0.3), (0, 10, 0.2), (10, 10, 0.9)]],
    "exponential": [{"rate": r, "ll": f(stats.expon.logpdf(np.abs(ll_x), scale=1 / r).sum())} for r in [0.02, 0.5]],
}

# Paired t-test and Mann–Whitney U (B vs A).
rng_p = np.random.default_rng(11)
before = rng_p.normal(70, 12, size=14)
after = before + rng_p.normal(2, 4, size=14)
fx["pairedT"] = []
for alt in ALTERNATIVES:
    res = stats.ttest_rel(after, before, alternative=alt)
    fx["pairedT"].append({"before": [float(v) for v in before], "after": [float(v) for v in after], "alternative": alt,
                          "t": f(res.statistic), "pValue": f(res.pvalue), "df": int(res.df)})
fx["mannWhitney"] = []
for a, b in [(rng_p.normal(0, 1, 12), rng_p.normal(0.8, 1, 15)),
             ([1, 2, 2, 3, 3, 3, 4, 7], [2, 3, 4, 4, 5, 5, 6, 9, 9]),
             (rng_p.exponential(1, 30), rng_p.exponential(1, 25) + 5)]:
    a = [float(v) for v in a]; b = [float(v) for v in b]
    for alt in ALTERNATIVES:
        res = stats.mannwhitneyu(b, a, alternative=alt, method="asymptotic", use_continuity=True)
        fx["mannWhitney"].append({"a": a, "b": b, "alternative": alt, "u": f(res.statistic), "pValue": f(res.pvalue)})

# Prediction interval for a new observation, and regression bands (statsmodels).
import statsmodels.api as sm
xs_pi = samples[1]
m, s_, n_ = np.mean(xs_pi), np.std(xs_pi, ddof=1), len(xs_pi)
tq = stats.t.ppf(0.975, n_ - 1)
fx["predictionInterval"] = {"values": [float(v) for v in xs_pi],
                            "pi": [f(m - tq * s_ * np.sqrt(1 + 1 / n_)), f(m + tq * s_ * np.sqrt(1 + 1 / n_))]}
rx = np.arange(1.0, 21.0)
ry = 3 + 0.7 * rx + rng_p.normal(0, 2, size=20)
ols = sm.OLS(ry, sm.add_constant(rx)).fit()
fx["regressionBand"] = []
for x0 in [0.0, 10.5, 30.0]:
    fr = ols.get_prediction(np.array([[1.0, x0]])).summary_frame(alpha=0.05).iloc[0]
    fx["regressionBand"].append({"x": [float(v) for v in rx], "y": [float(v) for v in ry], "x0": x0, "fit": f(fr["mean"]),
                                 "ci": [f(fr["mean_ci_lower"]), f(fr["mean_ci_upper"])],
                                 "pi": [f(fr["obs_ci_lower"]), f(fr["obs_ci_upper"])]})

# Gambler's ruin by solving the linear system of first-step equations (independent of the closed form).
fx["gamblersRuin"] = []
for start, target, pp in [(5, 10, 0.5), (10, 20, 18 / 37), (3, 30, 0.6), (50, 100, 0.49), (1, 2, 0.3)]:
    N = target
    A = np.zeros((N + 1, N + 1)); bw = np.zeros(N + 1); bd = np.zeros(N + 1)
    A[0, 0] = A[N, N] = 1; bw[N] = 1
    for i in range(1, N):
        A[i, i] = 1; A[i, i + 1] = -pp; A[i, i - 1] = -(1 - pp); bd[i] = 1
    win = np.linalg.solve(A, bw)[start]
    dur = np.linalg.solve(A, bd)[start]
    fx["gamblersRuin"].append({"start": start, "target": target, "p": pp, "win": f(win), "rounds": f(dur)})

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(fx, indent=1))
print(f"wrote {OUT.relative_to(Path.cwd()) if OUT.is_relative_to(Path.cwd()) else OUT}: "
      + ", ".join(f"{k} ({len(v)})" for k, v in fx.items()))
