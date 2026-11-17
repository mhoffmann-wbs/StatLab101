<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

The effect of a change is rarely constant. Regular visitors notice something new and click it out of curiosity: a
**novelty effect**. The boost fades as the shine wears off, and what is left is the effect you actually care about.
The opposite exists too: people dislike a changed layout at first and need a few days to get used to it
(**change aversion**, or a _learning effect_). Set the novelty slider below zero to see it.

On top of that, **weekdays and weekends differ**. Different people visit, with different intentions and baseline
rates, and a change may work on one kind of day and not on the other. A test that covers a week and a half
over-represents some days and quietly shifts the estimate.

The simulation below runs an A/B test for up to six weeks. The grey bands are weekends. You pick the day on which
you stop and read the result.

<Simulation />

<TryThis>

- Start with the defaults (+2 % long run, +8 % novelty) and stop after **3 days**. How far is the estimate from the
  long-run lift, and is it "significant"? Then move to **28 days**. Does the overstatement disappear completely?
- Set the novelty boost to **0 %** and the weekend effect to **none**. Compare stopping after **7**, **10** and
  **14 days**. Why is day 10 worse than day 7, even though it has more data?
- Make the novelty boost **negative** (e.g. −8 %). Now an early stop makes the change look harmful. Which
  stopping day shows the long-run effect best?
- Set the half-life to **8 days** and look at the daily chart. How many weeks does it take before the dots settle
  around the dashed line? What does that mean for a 7-day test?
- Click **New random run** a few times with the defaults. The noise changes the cumulative line from run to run, but
  does the early overstatement ever go away?

</TryThis>

## How the simulation works

Every day _d_ = 1…42 has the same number of visitors in A and B: 5,000 on weekdays and 8,000 on weekends, starting on
a Monday. The baseline conversion rate in A is 10 % on weekdays and 8 % on weekends. In B the rate is multiplied by
(1 + lift), where the true relative lift of day _d_ is

<Formula tex={String.raw`\text{lift}_d = \text{long-run} \cdot f_d + \text{novelty}\cdot e^{-(d-1)/\tau},\qquad \tau = \frac{\text{half-life}}{\ln 2}`} />

Here _f_<sub>d</sub> is 1 on weekdays and the "weekend effect" factor (1, ½ or 0) on weekends. The daily conversions
are drawn from binomial distributions. The cumulative estimate is the two-proportion test on all days so far, and
the lift is shown relative to the rate in A.

## What to do about it

- **Plot the effect by day.** If the dots trend downwards, you have a novelty effect. If they climb, it is a learning
  effect.
- **Compare new and returning users.** Novelty mostly hits people who have seen the old version. New visitors show
  the steady-state effect sooner.
- **Run whole weeks**, at least one, better two full cycles, and decide on the length _before_ the test starts (see
  the modules on sample size and on peeking).
- **Be wary of the first days.** If the effect keeps shrinking at the end of the test, extend it, or analyse only
  the later part. That is a judgement call, so say so in your report.
- If weekday and weekend visitors react differently, you are close to a Simpson's-paradox situation: the overall
  number depends on the mix of days.

The estimate after any number of days is a traffic-weighted average of the daily effects:

<Formula tex={String.raw`\hat{\Delta} \approx \sum_{d} w_d\,\Delta_d, \qquad w_d = \frac{n_d}{\sum_{d'} n_{d'}}`} />

Days with more traffic (the weekends here) count more. If the test stops at a partial week, the weights no longer
match a normal week, and early days with a big novelty effect carry a large share of the total.

**Takeaway:** an A/B test measures the effect during the test, not forever. Run whole weeks, watch the daily
effect, and do not trust a short test just because it is significant.
