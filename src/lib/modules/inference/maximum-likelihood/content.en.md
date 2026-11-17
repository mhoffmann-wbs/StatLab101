<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A coffee machine is supposed to fill 250 ml, and you have 12 measurements. Which mean would you guess for the machine?
Probability usually runs one way: fix the parameter, then ask how likely a certain outcome is. **Likelihood** turns this
around. It uses the same formula, but now the data are fixed and the parameter is what varies: how plausible is each
candidate value, given what you saw?

For one measurement, the normal density tells you how well a candidate mean fits it. For all 12 together, multiply
these densities. The candidate with the largest product, the one under which your data are **most probable**, is the
**maximum-likelihood estimate**.

Below, move the candidate μ. The vertical sticks are the densities of the individual measurements, and the likelihood
is their product. Drag the dots to change the data.

<Simulation />

<TryThis>

- Slide **Candidate μ** from far left to far right and watch the sticks. Which candidate makes the product of the
  stick heights largest? Check the value of **μ̂** in the table.
- Switch **Curve below** to **Likelihood**. The curve is a bell shape that is tiny at both ends. Then switch to
  **Log-likelihood**. What changes in the shape, and what stays the same, namely the position of the peak?
- Drag a single dot far to the right. The maximum moves too. By how much, compared with the change in the mean of the
  data? Now compare **μ̂** with **Mean of the data x̄**.
- Drag all dots close together, then spread them out. Does the shape of the log-likelihood curve change? Why not?
  With known σ, only x̄ and n matter for its position and width, and the spread of the dots does not enter.
- Compare the **Interval where ℓ ≥ max − 1.92** with **x̄ ± 1.96·σ/√n**. For a normal mean with known σ, they are
  the same interval.
- Press **New sample** a few times. The peak lands in a new place each time, but its width stays the same. Why?

</TryThis>

## Why logs

The likelihood of independent measurements is a product of densities:

<Formula tex={String.raw`L(\mu) = \prod_{i=1}^{n} f(x_i \mid \mu)`} />

Each factor is small, so the product shrinks quickly. With 12 measurements it is already around 10⁻¹⁹, and with a few
thousand it falls below what a computer can store (it underflows to 0). The logarithm fixes this: it turns the product
into a sum, which is stable and easier to work with. Because log is increasing, the peak stays where it was.

<Formula tex={String.raw`\ell(\mu) = \log L(\mu) = \sum_{i=1}^{n} \log f(x_i \mid \mu)`} />

For a normal distribution with known σ, maximising ℓ means minimising the sum of squared distances to μ. The solution is the mean:

<Formula tex={String.raw`\hat\mu = \arg\max_\mu \, \ell(\mu) = \bar{x}`} />

Other models give other answers. For a proportion, the estimate is the share k/n of successes.

## How sure is the estimate?

The **curvature** at the peak tells you how precise the estimate is. A sharp peak means that moving the candidate a bit
costs a lot of log-likelihood, so the data pin the parameter down. A flat peak means that many values explain the data
about equally well. More data make the curve steeper and the peak narrower. The values of μ whose log-likelihood is at
most 1.92 below the maximum form an approximate 95 % interval. That cut-off is half of 3.84, the 95 % quantile of the
χ² distribution with one degree of freedom. Here it matches the familiar x̄ ± 1.96·σ/√n exactly.

Many methods use this idea. Logistic regression is fitted by maximum likelihood,
and the Bayesian view in Bayesian A/B testing multiplies the likelihood by a prior.

**Takeaway:** likelihood asks how well each parameter value explains the data you have. The value where the log-likelihood peaks is the
maximum-likelihood estimate, which for a normal mean is x̄, and how sharply it peaks tells you how precise it is.
