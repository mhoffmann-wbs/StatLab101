<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A p-value answers a backwards question: how surprising would these data be if there were no difference? What you
usually want to know is the forward one: given the data, how likely is it that B is better, and by how much?

The **Bayesian** approach answers that directly. You describe what you believe about a conversion rate as a curve.
Before the test, that curve is your **prior**. Every visitor who converts or does not convert reshapes it, and the
result is the **posterior**. With enough data, the curve becomes narrow: you know the rate well.

Below, the experiment from the A/B test simulator runs again, day by day, but you read it differently. The top chart
shows what you believe about both conversion rates, the middle chart what you believe about the relative uplift of B,
and the bottom chart how the probability that B is better develops.

<Simulation />

<TryThis>

- Press **Next day** a few times with the defaults. Watch the two curves: they get narrower and drift towards the true
  rates of 10 % and 11 %. What does a narrow curve tell you that the observed rate alone does not?
- Run 30 days and compare **P(B &gt; A)** with the **z-test p-value** on the same data. Both can look "good", but they
  answer different questions. Why is P(B &gt; A) not simply 1 minus the p-value?
- Set the uplift to 0 % – there is nothing to find – and press **Run 30 days**, then **New random run**, many times.
  How often does the bottom line cross 95 % at some point, even though A and B are identical? What does that
  mean for a rule like "stop as soon as P(B &gt; A) &gt; 95 %"? (Compare the peeking module.)
- Choose **Informed** with a strength of 2,000 and go to day 1. Compare the curves with the flat prior on the same day.
  Then go to day 30. Where is the prior still visible, and where has the data taken over?
- Switch the true uplift to −10 % and watch **Expected loss of choosing B**. It is the average conversion rate you
  give up if you pick B. How many days until it drops below 0.05 percentage points for the better choice? Would
  that be a sensible stopping rule?
- Set the visitors per day to 5,000 and the uplift to +2 %. How does the credible interval of the uplift change
  compared with 500 visitors per day after the same number of days?

</TryThis>

## From prior to posterior

Conversion rates live between 0 and 1, and the **Beta distribution** is the matching family of curves. Start with a
Beta prior, and observe x conversions among n visitors. The update is simple addition (the Beta prior is _conjugate_
to the binomial data):

<Formula tex={String.raw`p \sim \text{Beta}(a, b) \quad\Longrightarrow\quad p \mid \text{data} \sim \text{Beta}(a + x,\; b + n - x)`} />

Beta(1, 1) is flat and says "no idea". Beta(a, b) with a + b = 200 acts like 200 visitors you saw before the test.
Do this for both variants independently, and you get two posteriors. From them you can read off:

<Formula tex={String.raw`P(p_B > p_A) = \iint_{p_B > p_A} f_A(p_A)\, f_B(p_B)\, dp_A\, dp_B`} />

the probability that B is better, and the **expected loss** of choosing B, the conversion rate you give up on average
if B is actually worse (and nothing if it is better):

<Formula tex={String.raw`\mathbb{E}[\text{loss}_B] = \mathbb{E}\big[\max(p_A - p_B,\, 0)\big]`} />

The page computes P(B &gt; A) by numerical integration and checks it with 20,000 random draws from both posteriors.
The same draws give the **95 % credible interval** of the relative uplift (p<sub>B</sub> − p<sub>A</sub>) / p<sub>A</sub>:
the range that contains the uplift with 95 % probability, given the data and the prior.

## An honest comparison

The Bayesian numbers are easier to read than a p-value. "B is better with probability 93 %" is a sentence a
product team can use, and expected loss says what a wrong decision costs. But they are not free:

- **The prior matters when data are scarce.** After one day, a strong prior still dominates the picture. It fades as
  data accumulate, but a badly chosen prior can mislead for a long time.
- **A credible interval is not a confidence interval.** It says where the rate probably is, given this prior. A
  confidence interval is a statement about the procedure over many repeated experiments.
- **Peeking still hurts.** If you stop the first time P(B &gt; A) exceeds 95 %, you will declare a winner far more
  often than 5 % of the time when there is no difference. A probability is not a licence to look at it a hundred
  times and stop at the best moment. Decide the stopping rule in advance, for example a fixed sample size or a limit on
  the expected loss, and check how it behaves in a simulation.

**Takeaway:** Bayesian A/B testing turns the data into beliefs: a posterior for each rate, the probability that B is
better, and the expected loss of a wrong choice. That answers the business question more directly than a p-value,
but it depends on the prior, and it does not make early stopping safe.
