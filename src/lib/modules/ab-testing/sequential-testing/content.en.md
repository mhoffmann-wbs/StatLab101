<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

The [peeking problem](../peeking/) is not that you look – it is that you look and stop at the first p &lt; 0.05 as if
you had looked only once. The fix is a **group-sequential design**: before the test starts you decide the maximum
sample size and the number of looks **K**, and at every look you compare z with a stricter boundary than 1.96.

Think of it as **spending your 5 %**: the false-positive budget is split across the looks. A _Pocock_ boundary spends
it evenly – the same strict z at every look. An _O'Brien–Fleming_ boundary spends almost nothing early (you need
overwhelming evidence from a small sample) and keeps nearly all of it for the end, where the boundary is close to
1.96.

<Simulation />

<TryThis>

- Start with **No difference (A/A)**, **K = 5** and run **1,000 experiments**. Compare the false-positive rate of
  the naive method with Pocock and O'Brien–Fleming. Which ones stay near 5 %?
- Raise **K to 20**. What happens to the naive method? And to the boundaries in the table – how strict is the first
  look of O'Brien–Fleming compared with Pocock?
- Switch to **Real lift** (80 % power for a single test at the end). Compare the power: what do you pay for the
  protection against peeking? Note the extra sample size the bars mention for 80 % power.
- Still with the real lift: look at the average sample size used. By how much do the sequential methods beat the
  maximum – and which one saves more?
- Set **K = 1**. Why do all three methods now agree?

</TryThis>

## How the boundaries are chosen

With K equally spaced looks, Pocock uses one constant for all looks, O'Brien–Fleming a boundary that shrinks like
1/√k. The constant c is chosen so that the chance of crossing _any_ boundary under H₀ is exactly α:

<Formula tex={String.raw`\text{Pocock: } c_k = c \qquad\qquad \text{O'Brien–Fleming: } c_k = c\sqrt{K/k}`} />

<Formula tex={String.raw`P_{H_0}\bigl(\,|Z_k| \ge c_k \text{ for at least one } k \le K\bigr) = \alpha`} />

There is no simple closed form for c, because the z values of different looks are correlated – today's data contain
yesterday's. The app finds c by numerical integration. The price for the strict boundaries is a slightly larger
maximum sample size for the same power (see the bars); the reward is that a real effect often ends the test early.

The looks must be planned. If you cannot say in advance when you will look, _alpha-spending functions_ (Lan–DeMets)
adapt the boundaries on the fly, and _always-valid p-values_ (such as the mSPRT) allow continuous monitoring.

**Takeaway:** looking early is fine if you pay for it – plan K in advance, use boundaries that keep the overall
false-positive rate at 5 %, and let strong effects stop the test early.
