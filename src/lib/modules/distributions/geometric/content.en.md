<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

In the [binomial module](../binomial/) you fixed the number of trials n and counted the successes. Turn that around:
fix the number of successes at **one** and count the **trials until it happens**. Roll a die until the first six
shows up. Sometimes it is the very first roll, sometimes it takes twenty. The number of rolls X follows a
**geometric distribution**.

Each roll is a yes/no trial with success probability p (for a six, p = 1/6). Reaching the first success on roll k
means k − 1 failures first and then a success. Short waits are the most likely, long ones get rarer step by step,
and the bars shrink by the same factor 1 − p every time. The average wait is 1/p: six rolls for a six.

There is a second surprise: the distribution has **no memory**. After ten rolls without a six, the wait still ahead
of you looks exactly like the wait at the very start. The six is not "due". This is also the discrete twin of the
[exponential distribution](../exponential/), which describes the same idea for continuous waiting times.

Press **Roll until a six** to watch one experiment, then **Repeat 1,000 times** and compare the simulated
shares (dots) with the theory (bars).

<Simulation />

<TryThis>

- Press **Roll until a six** a few times. How much does the number of rolls vary from one experiment to the next?
- Press **Repeat 1,000 times** and compare the dots with the bars. Does the mean number of rolls land near 1/p = 6?
  Press the button again to add more experiments.
- Look at "Success within k rolls" and set k to **6**. Theory says 1 − (5/6)<sup>6</sup> ≈ 66.5 %. After a whole
  "expected" six rolls, about a third of all experiments still have no six. Which k do you need to reach 90 %?
- Set "You have already failed m times" to **10** and compare the dots in the lower chart with the bars. Do the
  further rolls look any different from a fresh start? Compare the average further rolls with 1/p.
- Drag p down to **2 %** and up to **50 %**. How do the shape of the bars and the mean 1/p change? Use **Die: 1/6** to
  go back to the die.

</TryThis>

## The formulas behind the bars

Let X be the number of trials up to and including the first success. Then k − 1 failures come first:

<Formula tex={String.raw`P(X = k) = (1 - p)^{k-1}\, p, \qquad k = 1, 2, 3, \dots`} />

Waiting longer than k trials means the first k trials all fail, so the cumulative probability is

<Formula tex={String.raw`P(X \le k) = 1 - (1 - p)^k, \qquad E[X] = \frac{1}{p}, \qquad \operatorname{sd}(X) = \frac{\sqrt{1 - p}}{p}`} />

The memorylessness is the statement that earlier failures do not change what is ahead:

<Formula tex={String.raw`P(X > m + j \mid X > m) = P(X > j)`} />

This is the **gambler's fallacy** turned around: a streak of failures does not make a success more likely on the next
trial, because every trial is independent and the chance is still p.

Be aware of a second convention: some books and software count only the **failures before the first success**, so the
support starts at 0 instead of 1 and the mean is (1 − p)/p. The module and the Python code use the version that counts
the successful trial too.

**Takeaway:** the number of trials until the first success is geometric: P(X = k) = (1 − p)<sup>k−1</sup>p with mean
1/p. Short waits are the most common, long streaks of bad luck happen regularly, and the past never changes the
wait still ahead.
