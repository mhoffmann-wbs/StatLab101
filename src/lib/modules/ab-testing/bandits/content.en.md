<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A classic A/B test is a fixed plan: split the traffic evenly, wait until the end, then decide. That is great for
learning, but while the test runs, half of your visitors see the worse variant. Every one of them is a conversion
you could have had.

A **multi-armed bandit** (named after slot machines, the "one-armed bandits") tries to learn and earn at the same
time. It faces an old trade-off: **explore** (show a variant just to find out how good it is) or **exploit** (show the
variant that looks best right now). Too much exploring wastes visitors. Too much exploiting can lock you onto a variant
that only looked good by luck.

**Thompson sampling** solves this in a neat way. For each variant, keep a Beta posterior from the conversions and
non-conversions so far. For every new visitor, draw one random conversion rate from each posterior and show the
variant with the highest draw. A variant that is probably the best gets most of the traffic, but one that is still
uncertain keeps getting a chance, because its wide posterior sometimes produces a high draw.

Below, both strategies run on the same kind of traffic. Press **Run** and watch the bandit move the traffic, while the
A/B test keeps the equal split. The defaults are realistic: the rates are close together, and that is exactly when
things are hard.

<Simulation />

<TryThis>

- Press **Run** with the defaults. Which variant does the bandit favour, and how fast? Compare the two **lost
  conversions** at the end. How many conversions did the bandit save out of 10,000 visitors?
- Make the difference larger: set A to 3 % and B to 6 %. Does the bandit commit faster? How does the saving change,
  and how does the posterior of the loser look under both strategies?
- Look at the dashed and solid curves of the worse variants in the posterior chart. Which strategy knows more about how
  bad they are? Why does that matter if you want to say "B beats A by about 0.6 percentage points" afterwards?
- Set all rates equal (for example 4 % each). There is nothing to win. How does the traffic share wander, and what
  is the regret of both strategies? Press **New random run** a few times: does the bandit ever "decide" on a winner that
  does not exist?
- Use 4 variants and 50,000 visitors. With more variants, the equal split wastes more traffic on losers. Does the
  bandit's advantage grow?

</TryThis>

## How the numbers work

Each variant k has had s<sub>k</sub> conversions and f<sub>k</sub> non-conversions. With a flat Beta(1, 1) prior, the
posterior of its conversion rate is

<Formula tex={String.raw`p_k \mid \text{data} \sim \text{Beta}(1 + s_k,\; 1 + f_k)`} />

Thompson sampling shows variant k with exactly the probability that k is the best one, given the data so far:

<Formula tex={String.raw`P(\text{show } k) = P\big(p_k = \max_j p_j \mid \text{data}\big)`} />

It does not compute this number. It gets it for free by drawing one rate per variant and picking the largest. The
table lists the same probability as **P(best)**, estimated from 2,000 draws.

To compare strategies, count the conversions you lost compared with always showing the best variant. This is the
**regret**. With visitors t = 1, …, T, a best rate p<sup>*</sup> and a variant k<sub>t</sub> shown to visitor t:

<Formula tex={String.raw`\text{Regret} = \sum_{t=1}^{T} \big(p^{*} - p_{k_t}\big)`} />

The chart shows this expected regret, using the true rates, which you only know in a simulation. For the A/B test it
grows in a straight line, because the loser keeps its share. For Thompson sampling it flattens as the traffic moves
away from the losers.

## What you pay for it

A bandit is not a free lunch.

- **Less data on the losers.** The rarely shown variants stay uncertain. You know which one is probably best, but not
  precisely _by how much_. If you need a clean estimate of the effect, for example to forecast revenue, an A/B test
  gives you a much tighter answer.
- **The sample is not balanced.** Because the traffic depends on earlier results, simple tools such as a z-test no
  longer behave as they were designed to. Estimates of the observed rate can be biased too, particularly for
  variants that had a bad start and were then abandoned.
- **Time-varying effects.** If rates change over the week or over the season, a bandit that stopped exploring may
  stick with yesterday's winner. An A/B test with an even split compares all variants over the same days.
- **Slow metrics.** A bandit needs the outcome fast, because it learns from it. If the result only arrives after weeks
  (retention, refunds), it steers with old information.

A bandit fits best when the test is short-lived (a campaign, a headline, a banner), when there are many variants, and
when you care about conversions during the test more than about a precise effect size. An A/B test fits when you need
an unbiased estimate and a clear decision, when the effect depends on the time of the week, or when the metric is
long-term.

Thompson sampling is not the only approach. The simplest alternative, **ε-greedy**, shows the best-looking variant
most of the time and a random one with probability ε, which explores in a cruder way.

**Takeaway:** a bandit trades knowledge for conversions. It loses fewer conversions while the test runs by moving the
traffic to the variant that looks best, but it learns less about the others and breaks the clean even split that
simple tests rely on. Use it when the cost of showing the worse variant matters most, and an A/B test when you need an
unbiased answer.
