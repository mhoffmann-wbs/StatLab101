export interface PythonParams {
	n: number;
	k: number;
	order: boolean;
	repeat: boolean;
}

export const python = ({ n, k, order, repeat }: PythonParams): string => {
	const func = order
		? repeat
			? `itertools.product(flavours, repeat=k)`
			: `itertools.permutations(flavours, k)`
		: repeat
			? `itertools.combinations_with_replacement(flavours, k)`
			: `itertools.combinations(flavours, k)`;
	const letters = Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i)).join('');
	const key = order ? (repeat ? 'order_rep' : 'order_norep') : repeat ? 'set_rep' : 'set_norep';
	return `import itertools
import math

n, k = ${n}, ${k}            # flavours, scoops
flavours = "${letters}"

# The four counting cases
counts = {
    "order_rep":   n ** k,                    # order matters, repeats allowed:  n^k
    "order_norep": math.perm(n, k),           # order matters, no repeats:       n! / (n-k)!
    "set_rep":     math.comb(n + k - 1, k),   # order ignored, repeats allowed:  C(n+k-1, k)
    "set_norep":   math.comb(n, k),           # order ignored, no repeats:       C(n, k)
}
for name, value in counts.items():
    print(f"{name:12s} {value:>12,}")

# List the active case: order ${order ? 'matters' : 'ignored'}, repeats ${repeat ? 'allowed' : 'not allowed'}
possibilities = ${func}
total = counts["${key}"]
print(f"\\n{total:,} possibilities")
limit = total if total <= 120 else 60              # list all, or only the first 60
for combo in itertools.islice(possibilities, limit):
    print("".join(combo))
if total > limit:
    print(f"... and {total - limit:,} more")
`;
};

export interface BirthdayPythonParams {
	n: number;
	seed: number;
}

export const pythonBirthday = ({ n, seed }: BirthdayPythonParams): string => `import math
import numpy as np

n, days = ${n}, 365            # people in the room, possible birthdays

# Exact: order matters, no repeats  ->  365 * 364 * ... * (365 - n + 1) / 365^n
p_no_match = math.perm(days, n) / days ** n
print(f"P(shared birthday)     = {1 - p_no_match:.4f}")

# Someone shares YOUR birthday: each of the other n - 1 people misses it with prob 364/365
print(f"P(someone has YOURS)   = {1 - (1 - 1 / days) ** (n - 1):.4f}")
print(f"pairs C(n, 2)          = {math.comb(n, 2)}")

# Simulation: 1,000 random rooms
rng = np.random.default_rng(${seed})
rooms = rng.integers(0, days, size=(1000, n))
shared = [len(set(room)) < n for room in rooms]
print(f"simulated share        = {np.mean(shared):.4f}")
`;
