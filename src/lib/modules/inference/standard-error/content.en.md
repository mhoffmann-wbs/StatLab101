<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Two numbers get mixed up all the time, and they answer two different questions. The **standard deviation** (SD) answers: how different are the individual values from each other? The **standard error** (SE) answers: how precisely do I know the average?

A pizza service has delivered 5,000 orders. Deliveries are usually around half an hour, but some take much longer. You can only look at a sample of them. The SD of a sample describes how much single deliveries vary, and that does not get smaller when you look at more orders. You just estimate it more reliably. The SE describes how much the sample mean would change if you drew another sample, and that shrinks as the sample grows.

<Simulation />

<TryThis>

- Set n = 10 and press **Draw 1 sample** a few times. The wide orange bar (±1 SD) always covers a good part of the dots. The narrow blue bar (±1 SE) is much shorter. Which of the two tells you how far single deliveries are from the average?
- Press **Draw 500 samples** with n = 10. Compare the SD of the sample means with σ / √n, and with the average s. Which of them matches the spread of the histogram?
- Move n to 100, then to 1,000, and draw 500 samples each time. The average s stays near σ, but the histogram of sample means gets narrower and narrower. What does that say about the two numbers?
- Find n = 20 and n = 80 in the chart at the bottom. Quadrupling the data halves the SE. How much more data do you need to cut it to a tenth?
- Set n = 2 and look at the average s. It is a bit below σ, and single values of s jump a lot. What happens to that scatter when n grows?

</TryThis>

## Error bars: say what they show

A chart with error bars is only readable if it says what the bars are. The same data gives very different bars: ±1 SD is wide and shows how much the values vary. ±1 SE is narrow and shows how well the mean is determined. A bar chart with SE bars can look as if the groups hardly overlap, even if the individual values overlap almost completely. Always write in the caption whether the bars are SD or SE (or a confidence interval).

The SE is also the building block of confidence intervals and tests. A 95 % interval for the mean is roughly x̄ ± 1.96 · SE, and many test statistics are an estimated difference divided by its SE.

## Key formulas

The SD of a sample describes the spread of single values:

<Formula tex={String.raw`s = \sqrt{\frac{\sum_{i=1}^{n}(x_i-\bar{x})^2}{n-1}}`} />

The standard error of the mean uses it, divided by the square root of the sample size:

<Formula tex={String.raw`\text{SE}(\bar{x}) = \frac{\sigma}{\sqrt{n}} \approx \frac{s}{\sqrt{n}}`} />

σ is usually unknown, so in practice you plug in s. The formula assumes independent observations.

## Takeaway

The SD describes the data and does not shrink with n. The SE describes the mean and shrinks with √n: four times the data halves it. When you see an error bar, ask which one it is.
