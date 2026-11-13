<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A straight line can always be fitted, and R² will tell you how much of the variation it explains. But R² does not
tell you whether a line was the right model in the first place. The **residuals** – what the line leaves
unexplained – do: if the model is adequate, they look like random noise around zero, and any visible pattern is a
warning sign.

Here, the energy use of machines is fitted against their runtime. Switch the data pattern and compare the scatter
plot with the residual plot below it.

<Simulation />

<TryThis>

- Start with the **curved** pattern and a straight line. Note R², then look at the residual plot: what shape do the
  residuals and the moving average form?
- Switch the fitted model to **quadratic curve**. What happens to the U shape in the residuals, to R² and to the
  residual standard error?
- Choose **spreading out**. Where along the runtime axis are the residuals small, where large? What does that mean
  for a prediction at 2 hours compared with one at 9 hours?
- Compare the **linear** pattern at noise level **3** and **9**. The residual plot stays patternless, but R² drops
  a lot. Is a lower R² the same as a wrong model?
- Choose **one outlier**. Press **New random run** a few times: how does the residual standard error compare with
  the linear pattern at the same noise level?

</TryThis>

## What a residual is

A **residual** is the part of an observation the model does not explain: the observed value minus the fitted value.

<Formula tex={String.raw`e_i = y_i - \hat y_i`} />

With a least-squares line the residuals always average exactly 0, so that alone says nothing about the fit. A good
model leaves residuals that

- scatter around 0 **without a pattern** (no U shape, no trend in the moving average),
- have about the **same spread** for all fitted values,
- contain no single extreme point that dominates the fit.

The residual standard error summarises their typical size:

<Formula tex={String.raw`s = \sqrt{\frac{\sum_{i=1}^{n} e_i^2}{n - p - 1}}`} />

where p is the number of predictors (1 for the line, 2 for the quadratic). The diagnosis text in the simulation
describes the pattern the data were generated with; with real data you read it off the plot yourself.

**Takeaway:** a high R² does not prove that the model is right. Always look at the residual plot: curvature, fanning
out and outliers show up there, even when R² looks fine.
