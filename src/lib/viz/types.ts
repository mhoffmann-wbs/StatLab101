/** The part of a d3 continuous scale (linear, log, sqrt…) that the axes need. */
export interface ContinuousScale {
	(value: number): number;
	ticks(count?: number): number[];
	range(): number[];
}
