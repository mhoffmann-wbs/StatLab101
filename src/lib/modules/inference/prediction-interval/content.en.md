<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A delivery company has recorded, for some of its vans, how many kilometres they drove on a day and how many litres of fuel they used. Two different questions can be asked of such data. _What is the average fuel use on a 150 km day?_ That asks where the regression line is, and a **confidence interval** answers it. _How much will tomorrow's 150 km trip use?_ That asks about one single day, and only a **prediction interval** answers it. Behind the data, secretly, is a line of 0.09 l per km plus a base of 2 l, and every day scatters around it with σ = 2.5 l.

<Simulation />

<TryThis>

- Look at the plot with **n = 20**. Which band is wider, and where is each band at its narrowest? Check that the narrow spot sits at the mean distance, and that both bands fan out towards the edges.
- Press **Check with 1,000 new days**. About how many of the new days land inside the prediction band, and how many inside the confidence band? Which band would you use to plan tomorrow's fuel budget for one van?
- Raise **n** to 200 and check again. The confidence band almost collapses onto the line. What happens to the prediction band and to the share of new days inside it?
- Set **x₀** to 260 km, far beyond the observed 40–220 km. How do both intervals change? What would you have to assume to trust them out there?
- Press **New random run** a few times at n = 5. How much does the line, and with it each band, wobble from sample to sample?

</TryThis>

## The extra "1 +"

Both intervals are built from the same ingredients: the residual standard deviation _s_, how far x₀ is from the mean distance x̄, and a _t_ value. For the regression line at distance x₀ the confidence interval is

<Formula tex={String.raw`\hat{y}(x_0) \;\pm\; t_{n-2,\,0.975}\cdot s\cdot\sqrt{\frac{1}{n} + \frac{(x_0-\bar{x})^2}{S_{xx}}}, \qquad S_{xx} = \sum_{i=1}^{n}(x_i-\bar{x})^2`} />

and the prediction interval is

<Formula tex={String.raw`\hat{y}(x_0) \;\pm\; t_{n-2,\,0.975}\cdot s\cdot\sqrt{1 + \frac{1}{n} + \frac{(x_0-\bar{x})^2}{S_{xx}}}`} />

The only difference is the **1** under the root. The terms 1/n and (x₀ − x̄)²/S<sub>xx</sub> describe how uncertain the line itself is. Both shrink as you collect more data. The 1 stands for the scatter of one new day around the true line, and no amount of data removes it. That is why the last chart levels off at about 2 · 1.96 · σ ≈ 9.8 l, while the confidence interval keeps shrinking towards zero.

Without a regression, the same idea holds for a plain mean. To estimate the mean you use x̄ ± t · s / √n. To predict one new value you use

<Formula tex={String.raw`\bar{x} \;\pm\; t_{n-1,\,0.975}\cdot s\cdot\sqrt{1 + \frac{1}{n}}`} />

The (x₀ − x̄)² term makes both bands curve: the further x₀ is from the data's centre, the more the tilt of the line matters. Beyond the observed range both bands keep widening, and they only hold if the straight-line model with constant scatter still applies there, which the data cannot tell you.

Using a confidence interval to judge single cases is a classic overconfidence mistake. It looks precise because the band is narrow, but it only describes the average. If many individual days fall outside it, that is exactly what you should expect.

**Takeaway:** a confidence interval is about the average, a prediction interval about the next single case. More data shrinks the first towards zero, but the second never gets narrower than the natural scatter of individual values.
