<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Many methods assume that data – or the errors of a model – are roughly normal. A histogram is a poor judge of
that: its shape depends on the bins, and the tails, where the differences matter most, are just a few low bars.
A **Q-Q plot** puts every value on a line instead. If the data are normal, the points follow a straight line.
If they are not, the way the points bend tells you how.

Pick a shape below and slide it away from normal. On the right, every dot is one value: the sorted values go
up the vertical axis, and the horizontal axis shows where that value would be expected if the data were normal.
Hover over the Q-Q plot to see how a single point is built.

<Simulation />

<TryThis>

- Select **Normal** with n = 20 and press **Draw sample** a few times. Even truly normal data wobble around the
  line, most of all at the ends. Tick the band: does it stay wide or narrow at the ends? Now set n to 1,000.
- Select **Right-skewed** and slide the distance from normal from 0 to 100 %. Which end of the Q-Q plot bends
  away first? Hover over the highest point: how far above the line is it?
- Select **Heavy tails** at full strength and compare both charts. In which chart is it easier to see that the
  data are not normal? Which way do the points bend at the left end and at the right end?
- Compare **Heavy tails** and **Light tails**. Describe both patterns in one sentence each.
- Select **Two peaks**. Where on the Q-Q plot do you find the gap between the two groups?
- Set n to 1,000, choose any shape and set the distance from normal to 15 %. Tick the band. Does the Q-Q plot
  show a deviation? Then go down to n = 30. Which sample size can tell the difference?

</TryThis>

## How the plot is built

Sort the n values, x₍₁₎ ≤ x₍₂₎ ≤ … ≤ x₍ₙ₎. The i-th smallest value stands for the share pᵢ of the data
below it. The Q-Q plot draws it at the **quantile of the standard normal distribution** for that share:

<Formula tex={String.raw`p_i = \frac{i - 0.5}{n}, \qquad z_i = \Phi^{-1}(p_i), \qquad \text{point } (z_i,\; x_{(i)})`} />

For normal data with mean μ and standard deviation σ, the i-th smallest value lies close to μ + σ·zᵢ, so the
points fall on a straight line. The reference line here runs through the first and the third quartile. It
therefore depends only on the middle half of the data, and the tails cannot pull it towards themselves:

<Formula tex={String.raw`\text{slope} = \frac{Q_3 - Q_1}{z_{0.75} - z_{0.25}}, \qquad \text{line passes through } (z_{0.25},\; Q_1)`} />

Read the deviations like this:

- **Right-skewed:** the points curve upwards like a banana; the right end climbs steeply, the left end stays
  flat.
- **Heavy tails:** an S-shape. Points dip below the line on the left and rise above it on the right – the
  extremes are more extreme than a normal distribution would produce.
- **Light tails:** the reverse S. The extremes are less extreme than expected.
- **Two peaks:** a step. The points climb steeply through each group and run flat across the gap between them.

Small samples always wobble at the ends, because single extreme values are pure chance. The band shows how far
normal samples of the same size wander, rank by rank. A large sample, on the other hand, reveals even tiny
deviations. Whether a deviation matters depends on the method: the t-test, for example, copes well with
moderate skew in large samples, as the module on revenue per user shows.

**Takeaway:** a Q-Q plot compares the sorted data with where normal data would lie. A straight line means
normal. Banana, S-shape and step each point to a different kind of deviation. Judge the ends against the sample
size before you call something non-normal.
