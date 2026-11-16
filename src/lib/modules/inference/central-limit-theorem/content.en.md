<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A single value from a population can land almost anywhere. The mean of a sample is much better behaved: high and low values cancel each other out, so means cluster around the population mean μ, and the larger the sample, the tighter they cluster.

The surprise is the shape. Whether the population is flat, lopsided or has two humps, the means of samples of the same size n pile up in the same bell curve. Pick a population, choose n, and collect sample means.

<Simulation />

**Call durations.** The second example works with sums. A support hotline handles n calls in a shift, and each call lasts a skewed, random time (mean 6 minutes). The total duration of the shift is a sum of n such calls. Because S = n·X̄, the Central Limit Theorem covers sums too: the total is approximately normal with mean nμ and spread σ√n. Switch to **Call durations** to see how well this works for the question "will the shift total exceed T?".

<TryThis>

- Choose **Skewed** and draw 1,000 samples for n = 1, 2, 5 and 30. For n = 1 the means simply reproduce the population. From which n on does the histogram look reasonably symmetric? Watch the skewness of the means fall towards 0.
- Choose **Bimodal** with n = 2 and draw 1,000 samples: you get three bumps (two low values, one of each, two high values). Now try n = 30. Where did the bumps go?
- Choose **One die** with n = 2. The histogram is a triangle: 7 is the most likely sum of two dice, and the mean is the sum divided by 2. Then try n = 30.
- With any population and n = 5, compare "sd of the means" with σ / √n. Then set n = 100: the spread should be about 4.5 times smaller than at n = 5, because √(100 / 5) ≈ 4.5.
- _Call durations:_ Set n = 1 and T = 0.25 hours (15 minutes) and simulate 1,000 shifts. The normal approximation of P(S &gt; T) and the simulated share differ clearly, because a single call is far from normal. Now try n = 40 with T = 4.5 hours: how close do the two numbers get?
- _Call durations:_ Start with n = 40 and T = 4.5 hours, then double both (n = 80, T = 9 hours). Does P(S &gt; T) stay the same? Compare the expected total, the spread σ√n and where T lies relative to them. Then look at σ/√n: the average call gets steadier while the total gets wider.
- Switch the normal curve off and on. Where does it fit well, and where does it miss for the skewed population at n = 5?

</TryThis>

## The theorem

Draw n independent values from a population with mean μ and standard deviation σ (both finite). For large n, the sample mean is approximately normally distributed:

<Formula tex={String.raw`\bar{X} \;\approx\; \mathcal{N}\!\left(\mu,\; \frac{\sigma^2}{n}\right), \qquad \text{SE}(\bar{X}) = \frac{\sigma}{\sqrt{n}}`} />

For sums, the same statement reads:

<Formula tex={String.raw`S_n = X_1 + \dots + X_n \;\approx\; \mathcal{N}\!\left(n\mu,\; n\sigma^2\right)`} />

The total has mean nμ and standard deviation σ√n: its spread grows with √n, while the spread of the mean S/n shrinks with 1/√n.

The centre μ and the spread σ / √n hold for every n (when drawing with replacement). Only the bell shape is an approximation that improves with n. The normal curve in the chart uses exactly these two numbers.

Two things the theorem does not say. The data themselves do not become normal: the population never changes, only the distribution of the _mean_ does. And "large" depends on the population: the symmetric ones are close to normal after a handful of values, while a strongly skewed one needs a lot more.

## Takeaway

Sample means are approximately normal with mean μ and standard error σ / √n, whatever the population looks like. That is why z-tests and t-tests work on data that are far from normal, such as revenue per user, where most users spend nothing and a few spend a lot: with enough users, the average behaves like a normal variable.
