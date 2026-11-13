<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A flat's rent depends on its living area and on its number of rooms. But big flats tend to have more rooms, so the two predictors move together. If you put both into one regression, the model can predict rents well, yet it struggles to say _which_ of the two is responsible for how much. This problem is called **multicollinearity**.

Below, the true effects are fixed: every extra m² adds 8 € and every extra room adds 60 €. You control how strongly area and rooms are correlated (ρ). Each draw is a new sample of flats, and the regression estimates both effects from it. Rooms are treated as a continuous number here to keep the maths simple.

<Simulation />

<TryThis>

- Set **ρ = 0** and draw one sample at a time. Then set **ρ = 0.95** and compare the ±2 SE whiskers of b̂₁ and b̂₂. Which one grows more in relative terms, and how does the VIF change?
- At **ρ = 0.95** draw **200 samples**. Look at the cloud of (b̂₁, b̂₂) pairs: why is it a thin diagonal ellipse? What does it mean when b̂₁ comes out too high? How often does b̂₂ even get the wrong sign?
- Compare the spread table at ρ = 0 and ρ = 0.95: the SD of b̂₂ explodes, while the SD of the predicted rent for the typical flat barely changes. And the unusual flat (large, but few rooms)? Why is it affected?
- Raise **n** from 30 to 500 at ρ = 0.95. Do the standard errors shrink? Does the VIF change?
- Compare the average R² at ρ = 0 and ρ = 0.95. Does the fit get worse?

</TryThis>

## Why the standard errors blow up

For a regression with an intercept, the variance of the estimated coefficient of predictor j is

<Formula tex={String.raw`\operatorname{Var}(\hat b_j) = \frac{\sigma^2}{(n-1)\,s_j^2}\cdot \mathrm{VIF}_j, \qquad \mathrm{VIF}_j = \frac{1}{1 - R_j^2}`} />

Here σ² is the noise variance, s_j² the sample variance of predictor j, and R_j² the R² of regressing predictor j on all the other predictors. With only two predictors, R_j² is simply the squared correlation r² between them. At r = 0.95 the VIF is about 10, so the standard error is about √10 ≈ 3 times larger than with uncorrelated predictors.

A larger n shrinks the factor 1/(n − 1) and with it the standard error, but the VIF stays. It only depends on how similar the predictors are. And since predictions only need the _combination_ b̂₁·area + b̂₂·rooms for flats that follow the usual pattern, the errors of b̂₁ and b̂₂ cancel each other out. For a flat that breaks the pattern, this protection disappears.

**Takeaway:** multicollinearity makes individual coefficients unreliable, not the model's predictions for typical cases. If you want to interpret single effects, you need predictors that vary independently, much more data, or you drop or combine one of the two.
