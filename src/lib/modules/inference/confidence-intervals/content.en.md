<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A coffee machine is meant to fill 200 ml per cup, but you don't know its true average. You measure a few cups and get a sample mean – which is almost surely a little off. So instead of a single number you report a range: a **confidence interval**. Below, the true mean is secretly μ = 200 ml, and every row is the interval from one new sample.

<Simulation />

<TryThis>

- Draw **100 samples** at 95 %. How many intervals miss μ (hollow red dots)? Expect about 5, but not exactly 5.
- Keep those samples and switch the level to **80 %**, then **99 %**. What happens to the width and to the number of misses?
- Set n = 3, draw 100 samples, then do the same with n = 100. Which intervals are narrower, and does the share of misses change?
- Look at a single red row. Is there any way to tell from that interval alone that it missed? Why not?

</TryThis>

## What the 95 % refers to

For a sample of _n_ values with mean x̄ and standard deviation _s_, the interval is

<Formula tex={String.raw`\bar{x} \;\pm\; t_{n-1,\,1-\alpha/2}\cdot\frac{s}{\sqrt{n}}`} />

with α = 1 − level. The factor _t_ grows with the level, so more confidence means a wider interval. The width shrinks with the square root of n: four times as many cups halve it. For small n, _t_ is noticeably larger than the familiar 1.96, because _s_ itself is uncertain.

The 95 % describes the **procedure**: if you repeated the whole experiment many times, about 95 % of the intervals would contain μ. It is _not_ the probability that μ lies in one particular interval. μ is a fixed number, and a finished interval either contains it or it doesn't – you just don't know which.

**Takeaway:** confidence is a property of the method, not of a single interval. Higher confidence costs width, and more data buys it back.
