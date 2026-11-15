export type ExampleId = 'fair' | 'loaded' | 'ticket' | 'custom';

export interface Example {
	values: number[];
	probs: number[];
	/** Price of one round (lottery ticket); 0 means there is none. */
	price: number;
	/** Upper end of the probability axis. */
	yMax: number;
}

export const EXAMPLES: Record<ExampleId, Example> = {
	fair: { values: [1, 2, 3, 4, 5, 6], probs: Array(6).fill(1 / 6), price: 0, yMax: 0.6 },
	loaded: {
		values: [1, 2, 3, 4, 5, 6],
		probs: [0.1, 0.1, 0.1, 0.1, 0.1, 0.5],
		price: 0,
		yMax: 0.6
	},
	ticket: { values: [0, 5, 100], probs: [0.9, 0.09, 0.01], price: 2, yMax: 1 },
	custom: {
		values: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
		probs: [0.05, 0.1, 0.15, 0.2, 0.2, 0.1, 0.1, 0.05, 0.03, 0.02, 0],
		price: 0,
		yMax: 0.6
	}
};

export const EXAMPLE_IDS = Object.keys(EXAMPLES) as ExampleId[];

/** Set probability `i` to `p` and rescale the others proportionally so that the total stays 1. */
export function setProbability(probs: number[], i: number, p: number): number[] {
	const n = probs.length;
	const q = Math.min(1, Math.max(0, p));
	const rest = probs.reduce((s, v, j) => (j === i ? s : s + v), 0);
	return probs.map((v, j) => {
		if (j === i) return q;
		return rest > 0 ? (v / rest) * (1 - q) : (1 - q) / (n - 1);
	});
}
