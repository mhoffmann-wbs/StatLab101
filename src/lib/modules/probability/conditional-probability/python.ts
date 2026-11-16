export interface ShopParams {
	example: 'shop';
	mobileShare: number; // 0..1
	rateMobile: number; // 0..1
	rateDesktop: number; // 0..1
	total: number;
}

export interface CardsParams {
	example: 'cards';
	replace: boolean;
	seed: number;
}

export interface MontyParams {
	example: 'monty';
	doors: number;
	games: number;
	seed: number;
}

export type Params = ShopParams | CardsParams | MontyParams;

const shopPython = ({
	mobileShare,
	rateMobile,
	rateDesktop,
	total
}: ShopParams) => `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

N = ${total}                    # visitors
p_mobile = ${mobileShare}        # share of mobile visitors
rate = {"mobile": ${rateMobile}, "desktop": ${rateDesktop}}   # purchase rate per device

# Joint probabilities of the four device/outcome combinations
rows = []
for device, share in [("mobile", p_mobile), ("desktop", 1 - p_mobile)]:
    rows.append((device, "bought", share * rate[device]))
    rows.append((device, "did not buy", share * (1 - rate[device])))
joint = pd.DataFrame(rows, columns=["device", "outcome", "p"])

# 2x2 table of expected counts, rounded to whole visitors that still sum to N
exact = joint["p"].to_numpy() * N
counts = np.floor(exact).astype(int)
extra = N - counts.sum()
counts[np.argsort(-(exact - counts), kind="stable")[:extra]] += 1
joint["visitors"] = counts
table = pd.crosstab(joint["device"], joint["outcome"], values=joint["visitors"],
                    aggfunc="sum", margins=True, margins_name="total")
print(table, "\\n")

# Conditional probabilities: normalise rows (condition on device) or columns (condition on outcome)
exact_tab = pd.crosstab(joint["device"], joint["outcome"], values=joint["p"], aggfunc="sum")
print("P(outcome | device):")
print(exact_tab.div(exact_tab.sum(axis=1), axis=0).round(4), "\\n")
print("P(device | outcome):")
print(exact_tab.div(exact_tab.sum(axis=0), axis=1).round(4), "\\n")

p_bought = exact_tab["bought"].sum()
p_b_given_m = exact_tab.loc["mobile", "bought"] / exact_tab.loc["mobile"].sum()
p_m_given_b = exact_tab.loc["mobile", "bought"] / p_bought
print(f"P(bought)          = {p_bought:.2%}")
print(f"P(bought | mobile) = {p_b_given_m:.2%}")
print(f"P(mobile | bought) = {p_m_given_b:.2%}   <- a different question than P(bought | mobile)")
print("Independent (P(bought | mobile) = P(bought))?", np.isclose(p_b_given_m, p_bought))

# Mosaic plot: width = device share, height = outcome share within the device
fig, ax = plt.subplots(figsize=(6, 4))
x0 = 0
for device in ["mobile", "desktop"]:
    w = exact_tab.loc[device].sum()
    h = exact_tab.loc[device, "bought"] / w
    ax.bar(x0, h, width=w, align="edge", color="tab:orange", edgecolor="white")
    ax.bar(x0, 1 - h, width=w, bottom=h, align="edge", color="tab:blue", alpha=0.4, edgecolor="white")
    ax.text(x0 + w / 2, 1.02, device, ha="center")
    x0 += w
ax.set_xlim(0, 1)
ax.set_ylim(0, 1)
ax.set_xlabel("share of visitors by device")
ax.set_ylabel("share within device (orange = bought)")
plt.show()
`;

const cardsPython = ({ replace, seed }: CardsParams) => `import numpy as np
from fractions import Fraction

replace = ${replace ? 'True' : 'False'}   # put the first card back and reshuffle?
rng = np.random.default_rng(${seed})

# Exact probabilities (A = first card is an ace, B = second card is an ace)
p_a = Fraction(4, 52)
p_b_given_a = Fraction(4, 52) if replace else Fraction(3, 51)
p_b_given_not_a = Fraction(4, 52) if replace else Fraction(4, 51)
p_b = p_a * p_b_given_a + (1 - p_a) * p_b_given_not_a   # law of total probability

for name, p in [("P(A)", p_a), ("P(B)", p_b), ("P(B | A)", p_b_given_a), ("P(B | not A)", p_b_given_not_a)]:
    print(f"{name:13s} = {p}  ({float(p):.2%})")
print("Independent (P(B | A) = P(B))?", p_b_given_a == p_b, "\\n")

# Simulation: 100 000 pairs of cards. Cards 0..51, the cards 0..3 are the aces.
n = 100_000
card1 = rng.integers(0, 52, size=n)
if replace:
    card2 = rng.integers(0, 52, size=n)       # the first card is back in the deck
else:
    card2 = rng.integers(0, 51, size=n)       # one of the 51 remaining cards ...
    card2 += card2 >= card1                   # ... skipping the card already drawn
first = (card1 < 4).astype(int)               # 1 = ace
second = (card2 < 4).astype(int)

# 2x2 table of counts (rows: first card, columns: second card)
table = np.array([[np.sum((first == a) & (second == b)) for b in (1, 0)] for a in (1, 0)])
print("            second ace   second not ace")
print("first ace     ", table[0, 0], "       ", table[0, 1])
print("first not ace ", table[1, 0], "       ", table[1, 1], "\\n")

print(f"P(B)         exact {float(p_b):.4f}   simulated {second.mean():.4f}")
print(f"P(B | A)     exact {float(p_b_given_a):.4f}   simulated {second[first == 1].mean():.4f}")
print(f"P(B | not A) exact {float(p_b_given_not_a):.4f}   simulated {second[first == 0].mean():.4f}")
`;

const montyPython = ({ doors, games, seed }: MontyParams) => `import numpy as np
import matplotlib.pyplot as plt

n_doors = ${doors}
games = ${games}
rng = np.random.default_rng(${seed})

# Each game: the car is behind a random door, you pick a random door.
car = rng.integers(0, n_doors, size=games)
pick = rng.integers(0, n_doors, size=games)

# The host knows where the car is and opens all doors except your pick and one other door.
# If you picked the car, the other door is a random goat door; otherwise it is the car door.
offset = rng.integers(1, n_doors, size=games)      # 1..n-1: a random door other than your pick
other = np.where(pick == car, (pick + offset) % n_doors, car)

stay_wins = pick == car
switch_wins = other == car
print(f"always stay:   {stay_wins.mean():.3f}   (exact 1/n     = {1 / n_doors:.3f})")
print(f"always switch: {switch_wins.mean():.3f}   (exact (n-1)/n = {(n_doors - 1) / n_doors:.3f})")

# Conditional probability: you picked door 0 and the host opened door 1.
# Door 1 is open exactly when it is neither your pick nor the other closed door.
cond = (pick == 0) & (other != 1)
print(f"P(car behind the other door | picked 0, host opened 1) = {switch_wins[cond].mean():.3f}"
      f"   from {cond.sum()} games")

# Running win rate
k = np.arange(1, games + 1)
plt.plot(k, np.cumsum(stay_wins) / k, label="always stay")
plt.plot(k, np.cumsum(switch_wins) / k, label="always switch")
plt.axhline(1 / n_doors, color="gray", linestyle="--")
plt.axhline((n_doors - 1) / n_doors, color="gray", linestyle="--")
plt.xscale("log")
plt.xlabel("games")
plt.ylabel("share won")
plt.legend()
plt.show()
`;

export const python = (params: Params) =>
	params.example === 'shop'
		? shopPython(params)
		: params.example === 'cards'
			? cardsPython(params)
			: montyPython(params);
