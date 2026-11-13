<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

You can rarely ask everyone. So you ask some people and generalise: the **population** is everybody you care about, the **sample** is the few you actually measured. A number that describes the population (a **parameter**, such as the mean μ) is fixed, but usually unknown. The same number computed from a sample (a **statistic**, such as the sample mean x̄) is known, but changes with every sample you draw.

Here the population is a town of 5,000 commuters and their one-way commute time. Most people commute a short time, a few commute very long – the distribution is skewed to the right.

<Simulation />

<TryThis>

- Set n = 10 and draw a sample ten times. How far does x̄ jump around μ? Compare it with the table: does s look like σ?
- Press **Draw 100 samples** with n = 10 and note the standard deviation of the collected means. Then set n = 100 (this clears the collection) and draw 100 again. How much narrower is the spread?
- Compare that spread with the standard error σ / √n next to it. Quadrupling n should cut it roughly in half.
- Look at the median row. The population median is lower than μ because of the long right tail, so the sample median estimates the median, not μ. Which of the two is a statistic for μ?
- Draw a few samples with n = 5 and compare s with σ. The spread of a tiny sample is usually underestimated – which is why s divides by n − 1 instead of n (see below).

</TryThis>

## Parameters, statistics and the standard error

The sample mean and the sample standard deviation are

<Formula tex={String.raw`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i, \qquad s = \sqrt{\frac{1}{n-1}\sum_{i=1}^{n} (x_i - \bar{x})^2}`} />

The sample is centred on x̄ rather than on the unknown μ, so its points sit a bit closer to x̄ than to μ. Dividing by n − 1 instead of n corrects for that: s² is then right on average (an unbiased estimate of σ²). s itself still comes out slightly too small on average, but only noticeably for very small n.

How much x̄ varies from sample to sample is described by the standard error:

<Formula tex={String.raw`\text{SE}(\bar{x}) = \frac{\sigma}{\sqrt{n}}`} />

The sample here is drawn with replacement, so the formula holds exactly. In practice σ is unknown, and you estimate the standard error with s / √n.

## Takeaway

μ and σ are fixed; x̄ and s are random, because they depend on which people ended up in the sample. The typical error of x̄ shrinks with √n: to halve it, you need four times as many people.
