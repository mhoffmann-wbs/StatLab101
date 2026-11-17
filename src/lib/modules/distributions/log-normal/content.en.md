<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

The Central Limit Theorem says that the sum of many small, independent effects ends up bell-shaped. But many things in the world do not add up, they multiply: a company grows by a few percent each year, a file gets compressed by a factor, an income rises with every raise. A product of random factors is not normal. It is lopsided, it can never drop below zero, and a few extreme values stretch a long tail to the right.

Here is the trick. Take the logarithm and the product becomes a sum, since log(a·b) = log a + log b. A sum of many small effects is normal, so the logarithm of the product is normal, and the product itself is called log-normal.

Start with a capital of 100. In each period it grows by a random percentage between −g and +g, so on average it neither grows nor shrinks. Choose the volatility g and the number of periods k, and simulate 2,000 paths. Then compare the middle chart (the values) with the bottom one (their logarithms).

<Simulation />

<TryThis>

- Use the defaults (g = 20 %, k = 20) and simulate. Look at the histogram of the final values: mean and median are not the same. Which one is larger, and which direction does the long tail point?
- Read "Share below the start value". The growth in each period is fair, with an average of 0 %, and the mean stays close to 100. Why do most paths still end below 100?
- Set k = 1: the final values are still almost flat, and the log histogram is not bell-shaped. Increase k step by step (5, 20, 50). When does the log histogram start to look like the normal curve?
- Keep k = 20 and raise the volatility g from 10 % to 50 %. How do mean and median move apart, and what happens to the share of paths below 100?
- Tick "Logarithmic y-axis" for the paths. On this axis a constant growth rate is a straight line, and the paths spread out evenly instead of fanning out wildly. Compare it to the linear axis.

</TryThis>

## Mean, median and the typical value

If Y is normal with mean μ and standard deviation σ, then X = e^Y is log-normal with parameters μ and σ (both on the log scale):

<Formula tex={String.raw`Y = \ln X \sim \mathcal{N}(\mu, \sigma^2), \qquad X = e^{Y}`} />

The median and the mean follow from this:

<Formula tex={String.raw`\text{median}(X) = e^{\mu}, \qquad \mathbb{E}[X] = e^{\mu + \sigma^2/2}`} />

The mean is always larger than the median, by the factor e^(σ²/2), and the gap widens as σ grows. A few huge values pull the mean up, while the median is the value that half of the observations stay below. This is why you describe typical values of log-normal data (incomes, house prices, response times, file sizes, revenue per customer) with the median or the geometric mean e^(mean of the logs), which estimates e^μ, rather than with the arithmetic mean.

It also explains the simulation: each factor has an average of exactly 1, so the mean of the final values stays near 100. But the median is e^μ, and μ is slightly negative because a drop of 20 % hurts more than a rise of 20 % helps (0.8 · 1.2 = 0.96). So most paths end below the mean.

When you analyse such data, take the logarithm first. Many methods that expect a bell shape, such as t-tests, confidence intervals and regression, work much better on the log scale, where the data are roughly normal. A Q-Q plot of the logs is a good way to check that.

**Takeaway.** Sums of many small effects give a normal distribution, products give a log-normal one. Taking the logarithm turns the product back into a sum. Log-normal data are right-skewed with the mean above the median, so describe the typical value with the median and analyse on the log scale.
