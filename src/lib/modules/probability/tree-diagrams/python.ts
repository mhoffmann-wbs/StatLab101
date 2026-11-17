export interface Params {
	shares: number[]; // P(channel), sums to 1
	rates: number[]; // P(buy | channel)
	total: number;
	seed: number;
}

const list = (xs: number[]) =>
	'[' + xs.map((x) => String(Math.round(x * 1e6) / 1e6)).join(', ') + ']';

export const python = ({ shares, rates, total, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt

channels = ["search", "social", "newsletter"]
share = np.array(${list(shares)})   # P(channel): first branch
rate = np.array(${list(rates)})     # P(buy | channel): second branch

# Multiply along each path, add the paths that end in "buy"
p_buy_path = share * rate                 # P(channel and buy)
p_no_path = share * (1 - rate)            # P(channel and no buy)
p_buy = p_buy_path.sum()                  # law of total probability
print("sum of all six leaves:", round(p_buy_path.sum() + p_no_path.sum(), 10))
print("P(buy) =", " + ".join(f"{s:.1%} * {r:.1%}" for s, r in zip(share, rate)), f"= {p_buy:.2%}")

# Read the tree backwards (Bayes' theorem)
if p_buy > 0:
    posterior = p_buy_path / p_buy        # P(channel | buy)
    for name, s, q in zip(channels, share, posterior):
        print(f"{name:11s} {s:6.1%} of visitors, {q:6.1%} of buyers")
else:
    print("Nobody buys, so P(channel | buy) is undefined.")

# Simulation: ${total} visitors (other random numbers than on the page, so the counts differ a little)
rng = np.random.default_rng(${seed})
n = ${total}
channel = rng.choice(3, size=n, p=share)          # first branch
buys = rng.random(n) < rate[channel]              # second branch
print("\\nsimulated visitors per channel:", np.bincount(channel, minlength=3))
print("simulated buyers per channel:    ", np.bincount(channel[buys], minlength=3))
print(f"simulated share who buy: {buys.mean():.2%}  (exact {p_buy:.2%})")

# Mosaic plot: column width = P(channel), orange height = P(buy | channel); orange area = P(buy)
fig, ax = plt.subplots(figsize=(6, 4))
x0 = 0
for name, s, r in zip(channels, share, rate):
    ax.bar(x0, r, width=s, align="edge", color="tab:orange", edgecolor="white")
    ax.bar(x0, 1 - r, width=s, bottom=r, align="edge", color="tab:blue", alpha=0.4, edgecolor="white")
    ax.text(x0 + s / 2, 1.02, name, ha="center")
    x0 += s
ax.set_xlim(0, 1)
ax.set_ylim(0, 1)
ax.set_xlabel("share of visitors by channel")
ax.set_ylabel("share within channel (orange = buys)")
ax.set_title(f"orange area = P(buy) = {p_buy:.2%}", y=1.08)
plt.show()
`;
