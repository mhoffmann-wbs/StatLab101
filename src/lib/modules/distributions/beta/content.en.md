<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

How good is a button, an ad or a new checkout page? You never know its true click or conversion rate. You only see a few visitors and how many of them converted. A rate is a number between 0 and 1, so what you believe about it needs a distribution that lives on exactly that interval. The **Beta distribution** Beta(α, β) is that distribution.

Read α − 1 as the successes and β − 1 as the failures you have already seen. Beta(1, 1) means no idea at all: every rate is equally plausible. Beta(11, 91) is like 10 conversions in 100 visitors: the curve is concentrated near 10 %. The larger α + β, the more evidence stands behind the curve and the narrower it gets.

Below, shape the curve with α and β, then let data arrive. The visitors convert at a hidden true rate. After each batch the curve becomes the **posterior**, shown solid, while your starting curve (the **prior**) stays dashed.

<Simulation />

<TryThis>

- Press the preset buttons one after another: flat, U-shaped, bell, skewed, J-shaped. Which values of α and β give a U, and which a J? (Hint: compare them with 1.)
- Set α = β = 1 and press **Observe 100 visitors** once. The flat curve turns into a bump. Where is it centred, and how does that compare with the observed rate in "Data so far"?
- Keep pressing **Observe 100 visitors**. Watch the 95 % interval shrink and the strength α + β grow. Is the interval still shrinking just as fast after 1,000 visitors as after the first 100?
- Start with the **Bell 10 / 10** preset, which firmly believes in 50 %, and set the true rate to 12 %. How many visitors does it take until the posterior mean is below 20 %? Then repeat with **Flat 1 / 1**. How much does a strong prior slow learning down?
- Choose α = β = 0.5 (the **U-shaped** preset) and look at the mode. Why does the curve pile up at 0 % and 100 %?
- Set the true rate to 12 %, press **Reset data**, then **New random run** and **Observe 10 visitors**. Does the 95 % interval always contain the true rate after 10 visitors? What about after 100?

</TryThis>

## The shape and its summary numbers

The density is a power of x times a power of 1 − x. The constant that makes the total area equal to 1 is the Beta function B(α, β):

<Formula tex={String.raw`f(x) \propto x^{\alpha-1}(1-x)^{\beta-1}, \qquad 0 \le x \le 1`} />

Mean and standard deviation follow directly from α and β:

<Formula tex={String.raw`\mathrm{E}[X] = \frac{\alpha}{\alpha+\beta}, \qquad \mathrm{SD}[X] = \sqrt{\frac{\alpha\beta}{(\alpha+\beta)^2(\alpha+\beta+1)}}`} />

When both α and β exceed 1, the curve has a single peak (the mode) at

<Formula tex={String.raw`\frac{\alpha-1}{\alpha+\beta-2}`} />

If α and β are both below 1, the curve is U-shaped and piles up at 0 and 1. If only one of them is below 1, it is J-shaped.

## Learning from data

Suppose you observe s conversions and f non-conversions. The Beta prior and the Binomial data fit together like a lock and a key: the posterior is again a Beta distribution, with the counts simply added.

<Formula tex={String.raw`\text{Beta}(\alpha,\beta) \;\longrightarrow\; \text{Beta}(\alpha+s,\; \beta+f)`} />

This property is called **conjugacy**. It is why [Bayesian A/B testing](../../ab-testing/bayesian-ab/) can update its beliefs after every visitor with nothing more than addition. The shaded 95 % interval, from the 2.5 % to the 97.5 % quantile of the posterior, is a **credible interval**: given the prior and the data, the rate lies inside it with 95 % probability. This is a direct statement about the rate, unlike a [confidence interval](../../inference/confidence-intervals/), which describes the procedure.

**Takeaway:** Beta(α, β) is a curve for an unknown rate between 0 and 1, where α − 1 and β − 1 act like past successes and failures. Its mean is α/(α + β) and it gets narrower as α + β grows. New data update it by simple addition, Beta(α + s, β + f), and the 95 % interval of the result tells you how sure you can be.
