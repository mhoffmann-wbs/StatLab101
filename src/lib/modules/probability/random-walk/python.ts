export interface Params {
	start: number;
	target: number;
	p: number;
	seed: number;
	games: number;
	maxRounds: number;
}

export const python = ({ start, target, p, seed, games, maxRounds }: Params) => `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=${seed})
start = ${start}        # starting money in euro
target = ${target}       # stop when you reach this
p = ${p.toFixed(4)}      # probability to win one round (bet 1 euro each round)
games = ${games}
max_rounds = ${maxRounds}    # safety cap for one game


def play():
    """One game: returns the balance after every round and whether the target was reached."""
    path = [start]
    while len(path) <= max_rounds:
        steps = np.where(rng.random(1000) < p, 1, -1)      # next 1000 rounds
        chunk = path[-1] + steps.cumsum()
        over = np.flatnonzero((chunk <= 0) | (chunk >= target))
        if over.size:                                      # game ended inside this chunk
            path.extend(chunk[: over[0] + 1])
            break
        path.extend(chunk)
    return path, path[-1] >= target


results = [play() for _ in range(games)]
won = np.array([w for _, w in results])
rounds = np.array([len(b) - 1 for b, _ in results])

# Exact values (gambler's ruin)
if p == 0.5:
    win_exact = start / target
    rounds_exact = start * (target - start)
else:
    r = (1 - p) / p
    win_exact = (1 - r**start) / (1 - r**target)
    rounds_exact = start / (1 - 2 * p) - target / (1 - 2 * p) * win_exact

print(f"Reached the target: simulated {won.mean():.4f}, exact {win_exact:.4f}")
print(f"Average rounds:     simulated {rounds.mean():.1f}, exact {rounds_exact:.1f}")

for balance, w in results[-30:]:
    plt.plot(balance, color="tab:blue" if w else "tab:orange", alpha=0.5, lw=1)
plt.axhline(0, color="grey", ls="--")
plt.axhline(target, color="grey", ls="--")
plt.xlabel("round")
plt.ylabel("balance (euro)")
plt.title("Last 30 games: blue = reached the target, orange = ruined")
plt.show()
`;
