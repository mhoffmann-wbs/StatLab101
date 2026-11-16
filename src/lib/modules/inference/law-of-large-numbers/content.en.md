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

**Example "Die":** the same law holds for averages, not just shares. Roll a fair die and the running
mean of the pips settles at the expected value 3.5. The shaded band is now 3.5 ± 1.96 · σ/√n with
σ = √(35/12) ≈ 1.708, the standard deviation of a single roll.

<TryThis>

- Switch to **Die** and roll until the line stays within ±0.1 of 3.5. About how many rolls does that take? The band reaches ±0.1 at roughly 1,100 rolls.
- Compare the band at 100 rolls with the coin at p = 0.5: it is about 3.4 times as wide (±0.33 versus ±0.098), because one roll scatters 3.4 times as much as one flip (σ = 1.708 versus 0.5). Why does it still shrink with √n in both examples?

</TryThis>

**Example "Roulette":** a casino game shows the same law with a negative expected value. In European
roulette you bet €1 on red. Red wins with probability 18/37 because of the green 0, so one bet is worth
−1/37 ≈ −€0.027 on average. Early on a lucky streak can look like a profit; in the long run the running
average settles at about −2.7 cents per euro. The band is −1/37 ± 1.96 · σ/√n with σ = √(1 − (1/37)²) ≈ 1.

<TryThis>

- _Roulette:_ Press **Spin +10** a few times and start several new random runs. How often is the average above zero after 20 spins, and after 1,000?
- _Roulette:_ Run to 5,000 spins. The average per bet is stable, yet the total keeps drifting down (about n/37). Why do both statements fit together?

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
