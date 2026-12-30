<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Many measurements pile up around an average and thin out symmetrically on both sides, which gives the familiar bell shape.
Body height is a classic example: most adults are close to the average, and very short or very tall people are rare.
The **normal distribution** describes this shape with just two numbers, the mean μ (where the bell is centred) and the
standard deviation σ (how wide it is). The area under the curve between two heights is the probability of landing there.

Below, adult body height follows a normal distribution. Move μ and σ, pick a range, and read its probability off the shaded area.

<Simulation />

The simulation has a second example, **test scores** on an IQ-style scale (switch it at the top of the panel). Such scales are built so that scores have μ = 100 and σ = 15. Drag the score and watch three numbers: its z-score (how many σ it lies from the mean), its percentile (the share of people below it) and how rare it is, as "1 in N". The small z axis above the plot shows the same positions in standard deviations.

The simulation has a third example, **measurement error**: you weigh a 500 g reference weight again and again on a kitchen scale. Each reading is the true value plus a _bias_ (a systematic error of the scale) plus a _random error_. The random error is the sum of many small disturbances, which is why it is roughly normal. The bias shifts the whole bell away from 500 g, and σ sets how wide it is: a precise but miscalibrated scale is not an accurate one. If you average batches of n readings, the averages scatter less (σ/√n), but they stay centred on the biased value. Averaging more readings never fixes a miscalibrated scale.

<TryThis>

- Change only μ. The whole curve slides along the axis while its shape stays the same. The probability of a fixed range between a and b changes only because the range now sits elsewhere relative to the peak.
- Change only σ. The curve gets wider and flatter as σ grows. Why does the peak have to drop? (The total area under the curve is always 1.)
- Choose **above b** and move b until the probability is close to 5 %. With the defaults, about 5 % of people are taller than roughly 187 cm. Compare this with μ + 1.64 σ.
- Turn on ±1σ, ±2σ and ±3σ, then press **Draw 1,000 people** a few times. How close do the sampled shares come to 68.3 %, 95.4 % and 99.7 %? Does the match depend on μ and σ?
- Choose **above b** with b = 190. Read the z-score of a 190 cm person and compare it with the area on the standard normal curve. Then change σ to 6 cm: z changes, but is the standard normal curve still the same?
- _Test scores:_ drag the score to 130. What is z, and about what share of people score higher? Then try 115 and 145 and compare the "1 in N" values: how quickly does the tail thin out?
- _Test scores:_ set σ = 10 and keep the score at 130. z changes, but does the z axis still mark the same shape? Which score now has the same percentile as 130 had before?
- _Measurement error:_ set the bias to 0 and σ to 4 g, take 100 readings a few times, and note the share within ±5 g. Now set the bias to +8 g and σ to 1 g. The scale is far more precise, yet the share within ±5 g drops. Why? (Precision is not accuracy.)
- _Measurement error:_ set the bias to +3 g and n = 20, then take several hundred readings. The SD of the batch averages should be close to σ/√n, but where are the averages centred? Compare the mean with the true value: how many readings would you need to remove the bias?

</TryThis>

## Standardising and the 68–95–99.7 rule

The density of a normal distribution with mean μ and standard deviation σ is

<Formula tex={String.raw`f(x) = \frac{1}{\sigma\sqrt{2\pi}}\, e^{-\frac{(x-\mu)^2}{2\sigma^2}}`} />

The z-score tells you how many standard deviations a value lies above (or below) the mean:

<Formula tex={String.raw`z = \frac{x-\mu}{\sigma}`} />

Whatever μ and σ are, z follows the standard normal distribution N(0, 1). That is why one table (or one function Φ, the cumulative distribution function) is enough for all normal distributions:

<Formula tex={String.raw`P(a \le X \le b) = \Phi(z_b) - \Phi(z_a)`} />

The most famous values of Φ give the 68–95–99.7 rule. The exact shares within k standard deviations of the mean are

<Formula tex={String.raw`P(\mu - k\sigma \le X \le \mu + k\sigma) = 68.3\,\%,\ 95.4\,\%,\ 99.7\,\%\quad\text{for } k = 1, 2, 3`} />

**Takeaway:** μ moves the bell, σ stretches it, and the area under it is always 1. Standardising with z turns every normal distribution into the same N(0, 1), so probabilities become areas you can look up. About 68 % of values lie within one σ of the mean, 95 % within two, and almost all within three.
