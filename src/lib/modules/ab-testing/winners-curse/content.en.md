<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Your team runs a checkout test after test. Most of them show nothing, but now and then one comes out "significant" with a
juicy lift – and that is the one that gets shipped and celebrated. Months later the lift in the dashboard is only
a fraction of what the test promised. Nobody lied; this is the **winner's curse**.

The reason: a single test measures the true effect plus noise. When the test is too small, the noise is large compared
with the effect, and only the experiments where the noise happened to push the estimate far up cross the significance
line. Select the winners, and you select the lucky ones.

Below, the same checkout change is tested again and again. B really is a bit better than A, but the tests are small.

<Simulation />

<TryThis>

- Run **1,000 experiments** with the defaults. How many reach significance? Compare the average lift of those winners
  with the true lift of +3 %.
- Look at the orange bars: some significant results point the **wrong way** – B looks significantly worse than A,
  although it is really better. How common are they, and how do they change when you collect more visitors?
- Raise **visitors per group** step by step. Watch power climb and the exaggeration factor fall towards 1. At roughly
  what power is the exaggeration small enough not to matter?
- Set the **true lift to 0 %**. Now every significant result is a false positive. What does the histogram of the
  winners look like, and what happens to the exaggeration?
- In the lower chart, find your setting. Then pick a larger true lift (e.g. +15 %) with the default visitors – where
  does the point move, and why?

</TryThis>

## How much do winners exaggerate?

Suppose the estimate θ̂ of an effect θ is roughly normal around θ with standard error SE. A test is significant when
|θ̂| exceeds about 1.96·SE. If θ is small compared with SE, nearly all significant estimates lie far out in the tail –
by construction at least 1.96·SE away from zero, however small θ is. Gelman and Carlin call the resulting
overestimate the **type M (magnitude) error**, and a significant result with the wrong sign a **type S error**:

<Formula tex={String.raw`\text{exaggeration} = \frac{E\big[\,|\hat\theta|\ \big|\ \text{significant}\,\big]}{|\theta|}`} />

The lower chart plots this expected exaggeration against power. At 80 % power it is only about 1.1 – the winners are
nearly honest. At 10–20 % power it is typically 2–3 times or more, and it grows without limit as power falls towards α.
Power is the dial that tells you how badly the filter distorts what you see.

This is **regression to the mean** in disguise: you picked the extreme outcomes of a noisy measurement, so a re-run is
expected to land closer to the truth. It is also why published and shipped winners tend to look better than they
later perform.

**Takeaway:** plan for at least 80 % power. A surprisingly large winning lift from a small test is probably
inflated – re-test it or shrink the estimate towards what you expected before shipping.
