export type Mode = 'le' | 'ge' | 'eq';

export interface Params {
	n: number;
	p: number;
	k: number;
	mode: Mode;
	seed: number;
	example?: 'freethrow';
}

export interface GaltonParams {
	n: number;
	p: number;
	balls: number;
	seed: number;
}

const PROB = {
	le: { expr: 'dist.cdf(k)', label: 'P(X <= k)', lo: '0', hi: 'k' },
	ge: { expr: 'dist.sf(k - 1)', label: 'P(X >= k)', lo: 'k', hi: 'n' },
	eq: { expr: 'dist.pmf(k)', label: 'P(X = k)', lo: 'k', hi: 'k' }
} as const;

export const python = ({ n, p, k, mode, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
n = ${n}        # shots per session
p = ${p}      # probability of a hit
k = ${k}        # k for the probability calculator
dist = stats.binom(n, p)

# Theoretical probabilities P(X = k) for k = 0..n
ks = np.arange(n + 1)
pmf = dist.pmf(ks)

# Simulate 1 000 sessions: each one counts the hits in n shots
sessions = rng.binomial(n, p, size=1000)
freq = np.bincount(sessions, minlength=n + 1) / len(sessions)

print(f"Theory:    mean = {dist.mean():.3f}, sd = {dist.std():.3f}")
print(f"Simulated: mean = {sessions.mean():.3f}, sd = {sessions.std(ddof=1):.3f}")
print(f"${PROB[mode].label} with k = {k}: {${PROB[mode].expr}:.4f}")

# Bars = simulated shares, dots = theory
plt.axvspan(dist.mean() - dist.std(), dist.mean() + dist.std(), color="grey", alpha=0.15, label="mean ± sd")
plt.axvspan(${PROB[mode].lo} - 0.5, ${PROB[mode].hi} + 0.5, color="orange", alpha=0.25, label="${PROB[mode].label}")
plt.bar(ks, freq, alpha=0.6, label="simulated (1 000 sessions)")
plt.plot(ks, pmf, "o", color="black", markersize=4, label="theory")
plt.axvline(dist.mean(), linestyle="--", color="grey")
plt.xlabel("number of hits k")
plt.ylabel("probability")
plt.legend()
plt.show()
`;

export const pythonGalton = ({ n, p, balls, seed }: GaltonParams) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
n = ${n}          # rows of pegs
p = ${p}       # probability of bouncing right at a peg
balls = ${balls}    # number of balls to drop

# Each ball bounces right (True) or left (False) at every row.
# Its bin is the number of right bounces, which is binomial(n, p).
bounces = rng.random((balls, n)) < p
bins = bounces.sum(axis=1)
counts = np.bincount(bins, minlength=n + 1)

dist = stats.binom(n, p)
ks = np.arange(n + 1)
expected = dist.pmf(ks) * balls

print(f"Simulated: mean = {bins.mean():.3f}, sd = {bins.std(ddof=1):.3f}")
print(f"Theory:    mean = {dist.mean():.3f}, sd = {dist.std():.3f}")

# Normal approximation N(n p, n p (1 - p))
x = np.linspace(-0.5, n + 0.5, 300)
normal_curve = stats.norm(n * p, np.sqrt(n * p * (1 - p))).pdf(x) * balls

plt.bar(ks, counts, alpha=0.6, label="simulated balls")
plt.plot(ks, expected, "o", color="black", markersize=4, label="binomial(n, p) x balls")
plt.plot(x, normal_curve, color="orange", label="normal approximation")
plt.xlabel("bin = number of right bounces")
plt.ylabel("balls")
plt.legend()
plt.show()
`;

export interface GuessParams {
	n: number;
	m: number;
	k: number;
	known: number;
	seed: number;
}

export const pythonGuess = ({ n, m, k, known, seed }: GuessParams) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
n = ${n}        # questions
m = ${m}         # answer options per question
k = ${k}        # pass mark: at least k correct
known = ${known}    # answers you know for sure; you guess the rest
p = 1 / m       # chance that a guess is right

# Score = known answers + correct guesses ~ Binomial(n - known, p)
guessed = stats.binom(n - known, p)
scores = np.arange(known, n + 1)
pmf = guessed.pmf(scores - known)

# P(score >= k) = P(correct guesses >= k - known); sf(x) = P(X > x)
p_pass = guessed.sf(k - known - 1)
expected = known + (n - known) * p
print(f"Expected score: {expected:.2f} of {n}")
print(f"P(score >= {k}) = {p_pass:.4f}  (about 1 in {1 / p_pass:,.0f})")

# Simulate 1 000 test takers
takers = known + rng.binomial(n - known, p, size=1000)
freq = np.bincount(takers, minlength=n + 1) / len(takers)
print(f"Simulated: {np.mean(takers >= k):.3f} of 1 000 test takers passed")

# Bars = simulated shares, dots = theory
plt.axvspan(k - 0.5, n + 0.5, color="orange", alpha=0.25, label=f"pass (score >= {k})")
plt.bar(np.arange(n + 1), freq, alpha=0.6, label="simulated (1 000 test takers)")
plt.plot(scores, pmf, "o", color="black", markersize=4, label="theory")
plt.axvline(expected, linestyle="--", color="grey", label="expected score")
plt.xlabel("score (correct answers)")
plt.ylabel("probability")
plt.legend()
plt.show()
`;
