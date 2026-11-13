export type EventKey = 'sum7' | 'six' | 'doubles' | 'sum10';

export interface Params {
	event: EventKey;
	n: number;
	seed: number;
}

const EVENTS: Record<EventKey, { label: string; expr: string }> = {
	sum7: { label: 'sum is 7', expr: 'd1 + d2 == 7' },
	six: { label: 'at least one six', expr: '(d1 == 6) | (d2 == 6)' },
	doubles: { label: 'doubles', expr: 'd1 == d2' },
	sum10: { label: 'sum >= 10', expr: 'd1 + d2 >= 10' }
};

export const python = ({ event, n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from fractions import Fraction

rng = np.random.default_rng(seed=${seed})
n = ${n}        # number of rolls

# Event: ${EVENTS[event].label}
def event(d1, d2):
    return ${EVENTS[event].expr}

# Classical probability: favourable / possible outcomes of the 6 x 6 grid
faces = np.arange(1, 7)
grid1, grid2 = np.meshgrid(faces, faces)
favourable = int(event(grid1, grid2).sum())
theory = Fraction(favourable, 36)

# Roll two dice n times
die1 = rng.integers(1, 7, size=n)
die2 = rng.integers(1, 7, size=n)
hits = event(die1, die2)
rel_freq = hits.cumsum() / np.arange(1, n + 1)   # running relative frequency

print(f"Theory: {favourable}/36 = {float(theory):.4f} (reduced: {theory})")
print(f"Simulated: {hits.sum()} of {n} rolls = {rel_freq[-1]:.4f}")

# Distribution of the sum: observed vs. theoretical
sums = die1 + die2
observed = np.bincount(sums, minlength=13)[2:] / n
exact = np.array([6 - abs(s - 7) for s in range(2, 13)]) / 36

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4))
ax1.plot(np.arange(1, n + 1), rel_freq, label="relative frequency")
ax1.axhline(float(theory), linestyle="--", color="grey", label=f"theory {favourable}/36")
ax1.set_xscale("log")
ax1.set_ylim(0, 1)
ax1.set_xlabel("number of rolls")
ax1.set_ylabel("relative frequency")
ax1.legend()

ax2.bar(range(2, 13), observed, alpha=0.6, label="observed")
ax2.plot(range(2, 13), exact, "ko", label="theory")
ax2.set_xlabel("sum of the two dice")
ax2.set_ylabel("relative frequency")
ax2.legend()
plt.tight_layout()
plt.show()
`;
