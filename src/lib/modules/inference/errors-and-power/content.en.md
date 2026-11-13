<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Every test can be wrong in two ways, just like a court: it can convict an innocent person (a **false alarm**, Type I error)
or acquit a guilty one (a **missed effect**, Type II error). You pick how often you accept the first mistake – that is α.
How often the second one happens depends on how big the real effect is and how much data you have.

A bakery claims its loaves weigh 500 g. You weigh n loaves and test H₀: μ = 500 g against "the loaves are too light".
The left curve is what the sample mean looks like if H₀ is true, the other one what it looks like if the true mean is μ₁.
For simplicity the standard deviation σ is known here.

<Simulation />

<TryThis>

- Switch α from 0.05 to 0.01. The critical value moves away from 500 g. What happens to α, and what happens to β and the power?
- Increase n from 20 to 80. Both curves get narrower – why? Which shaded areas shrink, and which one grows?
- Move μ₁ closer to 500 g. How does the overlap of the curves change, and what happens to the power? What if μ₁ = 500 g exactly?
- Switch to the two-sided alternative at the same α. Why does the power drop a little, even though the true mean is still below 500 g?
- Press **Run 1,000 tests in each world** a few times. How close do the simulated α and power come to the calculated values?

</TryThis>

## How α, β and power are calculated

The sample mean of n loaves has the standard error

<Formula tex={String.raw`\mathrm{SE} = \frac{\sigma}{\sqrt{n}}`} />

and is approximately normal around μ₀ in the H₀ world and around μ₁ in the H₁ world. For the one-sided alternative μ &lt; μ₀
you reject H₀ when the sample mean falls below the critical value

<Formula tex={String.raw`\bar{x}_{\text{crit}} = \mu_0 - z_{1-\alpha}\cdot \mathrm{SE}`} />

By construction, the area of the H₀ curve below this value is α. The area of the H₁ curve above it is β, and the rest is the power:

<Formula tex={String.raw`\text{power} = 1-\beta = \Phi\!\left(\frac{\bar{x}_{\text{crit}} - \mu_1}{\mathrm{SE}}\right)`} />

A/B tests follow the same logic with a difference of two rates instead of one mean; the
[sample-size module](../../ab-testing/sample-size/) turns it into a planning tool.

**Takeaway:** you choose α, and β is the price. Lowering α makes false alarms rarer but misses more real effects. The way to
shrink both errors at once is more data – or a larger effect.
