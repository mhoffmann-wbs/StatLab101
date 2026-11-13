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

## Second example: a conversion rate

Switch the example to **Conversion rate**. Now a shop wants to know what share p of its visitors buy something. You see _n_ visitors, count the conversions and get an observed rate p̂. The classic (Wald) interval is

<Formula tex={String.raw`\hat{p} \;\pm\; z_{1-\alpha/2}\cdot\sqrt{\frac{\hat{p}(1-\hat{p})}{n}}`} />

It leans on a normal approximation that needs enough conversions, roughly n·p of 10 or more. With few conversions it breaks down: the interval can reach below 0 %, and when nobody converts (p̂ = 0) it collapses to a single point at 0 %, which looks certain but is not. The Wilson interval is built differently and stays inside 0 % to 100 %. Both methods are computed on the same samples, so you can switch the method and compare the coverage cards.

<TryThis>

- Set p = 2 %, n = 50, level 95 %, draw **100 samples** or more and look at the Wald interval. Then switch to **Wilson** on the same samples. Exact calculation: Wald contains p in only about 64 % of samples, Wilson in about 92 %. Which one is closer to 95 %, and what do you pay for it in width?
- With the same settings, find rows where nobody converted. How does the Wald interval look there, and does it contain p? Switch to Wilson and compare. Then raise n to 500: how often does that still happen?

</TryThis>

The exact numbers jump around as n or p change, so no rule fits every case. As a rule of thumb, the Wald interval is fine with many conversions and unreliable with few, while Wilson stays close to the nominal level in both.

**Takeaway:** confidence is a property of the method, not of a single interval. Higher confidence costs width, and more data buys it back.
