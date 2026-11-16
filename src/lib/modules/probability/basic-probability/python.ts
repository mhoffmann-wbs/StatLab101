export type DiceEventKey = 'sum7' | 'six' | 'doubles' | 'sum10';
export type CardEventKey = 'heart' | 'face' | 'ace' | 'redKing';
export type CoinEventKey = 'exactly2' | 'atLeast1' | 'allSame' | 'firstHeads';
export type Example = 'dice' | 'cards' | 'coins';

export interface Params {
	example?: Example;
	event: DiceEventKey | CardEventKey | CoinEventKey;
	coins?: number;
	n: number;
	seed: number;
}

const EVENTS: Record<DiceEventKey, { label: string; expr: string }> = {
	sum7: { label: 'sum is 7', expr: 'd1 + d2 == 7' },
	six: { label: 'at least one six', expr: '(d1 == 6) | (d2 == 6)' },
	doubles: { label: 'doubles', expr: 'd1 == d2' },
	sum10: { label: 'sum >= 10', expr: 'd1 + d2 >= 10' }
};

const CARD_EVENTS: Record<CardEventKey, { label: string; expr: string }> = {
	heart: { label: 'heart', expr: 'suit == 1' },
	face: { label: 'face card (J, Q, K)', expr: 'rank >= 10' },
	ace: { label: 'ace', expr: 'rank == 0' },
	redKing: { label: 'red card or a king', expr: '(suit == 1) | (suit == 2) | (rank == 12)' }
};

const cards = (event: CardEventKey, n: number, seed: number) => `import numpy as np
import matplotlib.pyplot as plt
from fractions import Fraction

rng = np.random.default_rng(seed=${seed})
n = ${n}        # number of draws (card is put back, deck reshuffled)

# Card index 0..51: suit = index // 13 (0 spades, 1 hearts, 2 diamonds, 3 clubs),
# rank = index % 13 (0 = ace, 1..9 = 2..10, 10 = J, 11 = Q, 12 = K)
# Event: ${CARD_EVENTS[event].label}
def event(suit, rank):
    return ${CARD_EVENTS[event].expr}

# Classical probability: favourable / possible cards in the deck
deck = np.arange(52)
favourable = int(event(deck // 13, deck % 13).sum())
theory = Fraction(favourable, 52)

# Draw n cards, each independent of the previous ones
draws = rng.integers(0, 52, size=n)
hits = event(draws // 13, draws % 13)
rel_freq = hits.cumsum() / np.arange(1, n + 1)   # running relative frequency

print(f"Theory: {favourable}/52 = {float(theory):.4f} (reduced: {theory})")
print(f"Simulated: {hits.sum()} of {n} draws = {rel_freq[-1]:.4f}")

plt.figure(figsize=(7, 4))
plt.plot(np.arange(1, n + 1), rel_freq, label="relative frequency")
plt.axhline(float(theory), linestyle="--", color="grey", label=f"theory {favourable}/52")
plt.xscale("log")
plt.ylim(0, 1)
plt.xlabel("number of draws")
plt.ylabel("relative frequency")
plt.legend()
plt.tight_layout()
plt.show()
`;

const COIN_EVENTS: Record<CoinEventKey, { label: string; expr: string }> = {
	exactly2: { label: 'exactly 2 heads', expr: 'heads == 2' },
	atLeast1: { label: 'at least 1 head', expr: 'heads >= 1' },
	allSame: { label: 'all the same', expr: '(heads == 0) | (heads == k)' },
	firstHeads: { label: 'first coin heads', expr: 'first' }
};

const coins = (event: CoinEventKey, k: number, n: number, seed: number) => `import numpy as np
import matplotlib.pyplot as plt
from fractions import Fraction

rng = np.random.default_rng(seed=${seed})
k = ${k}         # number of coins tossed together
n = ${n}        # number of tosses

# Event: ${COIN_EVENTS[event].label}
# heads = number of heads, first = True if the first coin shows heads
def event(heads, first):
    return ${COIN_EVENTS[event].expr}

# Classical probability: list all 2**k equally likely sequences (1 = heads)
outcomes = (np.arange(2**k)[:, None] >> np.arange(k - 1, -1, -1)) & 1
favourable = int(event(outcomes.sum(axis=1), outcomes[:, 0] == 1).sum())
theory = Fraction(favourable, 2**k)

# Toss k coins n times (each coin: heads with probability 1/2)
tosses = rng.integers(0, 2, size=(n, k))
hits = event(tosses.sum(axis=1), tosses[:, 0] == 1)
rel_freq = hits.cumsum() / np.arange(1, n + 1)   # running relative frequency

print(f"Theory: {favourable}/{2**k} = {float(theory):.4f} (reduced: {theory})")
print(f"Simulated: {hits.sum()} of {n} tosses = {rel_freq[-1]:.4f}")

plt.figure(figsize=(7, 4))
plt.plot(np.arange(1, n + 1), rel_freq, label="relative frequency")
plt.axhline(float(theory), linestyle="--", color="grey", label=f"theory {favourable}/{2**k}")
plt.xscale("log")
plt.ylim(0, 1)
plt.xlabel("number of tosses")
plt.ylabel("relative frequency")
plt.legend()
plt.tight_layout()
plt.show()
`;

export const python = ({ example = 'dice', event, coins: k = 3, n, seed }: Params) =>
	example === 'coins'
		? coins(event as CoinEventKey, k, n, seed)
		: example === 'cards'
			? cards(event as CardEventKey, n, seed)
			: dice(event as DiceEventKey, n, seed);

const dice = (event: DiceEventKey, n: number, seed: number) => `import numpy as np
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
