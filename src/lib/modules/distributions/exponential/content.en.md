<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

In the [Poisson module](../poisson/) you counted customers per minute. Look at the same random arrivals from the
other side: instead of counting, measure the **waiting time between two customers**. When events happen
independently at a constant average rate λ, these gaps follow an **exponential distribution** with mean 1/λ.

Most gaps are short and a few are very long, so the histogram starts high at zero and falls off smoothly.
Another odd property: the process has **no memory**. If you have already waited a while, the remaining wait
looks exactly like a fresh one.

Set the rate and the number of arrivals below, compare the simulated gaps with the theoretical curve, and test
the memorylessness yourself.

<Simulation />

<TryThis>

- Double λ from **2** to **4**. What happens to the mean gap and to the shape of the histogram? Check the
  theory column: does the mean follow 1/λ?
- Compare **mean and median** of the gaps. Why is the median smaller? Look at the long right tail.
- Set λ = **2** and move t to **1** minute, which is twice the mean gap of 0.5 minutes. What share of the gaps
  is longer than that? Compare it with e<sup>−2</sup> ≈ 13.5 %.
- Set s = **1** and look at the second histogram. The remaining waits again look like the original
  exponential curve. How does the average remaining wait compare with a fresh wait of 1/λ? Try other values
  of s.
- Use **n = 20** and press **New random run** several times, then use **n = 2,000**. How much do the sample
  mean and the histogram shape wobble in each case?
- Think of arriving at the counter at a random moment. The gap you land in is on average about **twice** as
  long as a typical gap, because long gaps cover more of the time line. Yet your remaining wait is still 1/λ
  on average. Why do both facts fit together?

</TryThis>

## The formulas behind the curve

Let T be the waiting time between two arrivals. Its density and the chance of waiting longer than t are

<Formula tex={String.raw`f(t) = \lambda e^{-\lambda t}, \qquad P(T > t) = e^{-\lambda t}, \qquad t \ge 0`} />

Mean, standard deviation and median are

<Formula tex={String.raw`E[T] = \frac{1}{\lambda}, \qquad \operatorname{sd}(T) = \frac{1}{\lambda}, \qquad \text{median} = \frac{\ln 2}{\lambda} \approx \frac{0.69}{\lambda}`} />

The distribution is memoryless:

<Formula tex={String.raw`P(T > s + t \mid T > s) = P(T > t)`} />

Having waited s minutes tells you nothing about how much longer you will wait. The exponential waiting time and the Poisson count
are two views of one process: gaps with mean 1/λ give on average λ arrivals per minute.

**Takeaway:** the gaps between independent random arrivals at rate λ are exponential: mean and standard
deviation 1/λ, a median of about 0.69/λ, many short and few long gaps – and no memory of how long you have
already waited.
