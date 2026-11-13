<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Flip a fair coin ten times and you might easily get seven heads – a share of 70 %. Flip it a thousand
times and the share will almost certainly be close to 50 %. The **Law of Large Numbers** says that the
average of many independent repetitions gets closer and closer to the true probability.

<Simulation />

<TryThis>

- Press **Play** and watch the first 20 flips. How far from p does the line wander at the start?
- Start a **new random run** a few times. Is the beginning always different? What about the end?
- Set p to 0.9. Is the line calmer or wilder than with p = 0.5? Look at the width of the shaded band.
- Turn off the logarithmic axis. Why does the convergence look so much less dramatic on a linear scale?

</TryThis>

## The idea in one formula

The share of heads after _n_ flips is the average of the individual results (1 = heads, 0 = tails):

<Formula tex={String.raw`\hat{p}_n = \frac{1}{n}\sum_{i=1}^{n} X_i \;\xrightarrow{\;n \to \infty\;}\; p`} />

How much the share typically scatters around p shrinks with the square root of n. The shaded band
shows about ±2 of these standard errors:

<Formula tex={String.raw`\text{SE}(\hat{p}_n) = \sqrt{\frac{p\,(1-p)}{n}}`} />

So to halve the scatter you need **four times** as many flips. Keep this in mind – it is exactly why
A/B tests need large samples to detect small differences.

A common misunderstanding is the _gambler's fallacy_: after five tails in a row, heads is **not**
"due". The coin has no memory. The share approaches p because the early streaks get diluted by many
new flips, not because they get compensated.
