<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

You change the colour of a "Buy now" button and want to know whether more visitors buy. In an
**A/B test** every visitor is randomly shown either the current version **A** or the new version **B**,
and you compare the **conversion rates** – the share of visitors who buy.

The catch: even if B is truly better, chance makes the observed rates jump around. Here you can set the
_true_ rates yourself – something you never know in real life – and watch what an experiment actually sees.

<Simulation />

The simulation has a second example, **e-mail subject lines** (switch it at the top of the panel). A newsletter goes
out with two subject lines, and each recipient randomly gets one. The metric is the **click-through rate**:
clicks divided by delivered e-mails. Unlike the button test, the whole list is sent at once, and the base rates are
low. A 20 % relative lift on a 2 % click-through rate is only 0.4 percentage points. The **power check** shows how
often the test notices such a difference, and how many recipients per subject line you would need for 80 % power.

<TryThis>

- Press **Play** with the default settings. On which day does the result become significant? Start a few
  **new random runs** – is it always the same day?
- Set both rates to **10 %** – an _A/A test_ where nothing differs. Run all 42 days several times and watch the
  p-value line. Does it ever dip into the green zone even though there is no real difference?
- Make the difference tiny (10 % vs. 10.5 %). Can you reach significance within 42 days? What helps more:
  more visitors per day or a larger α?
- Switch the top chart to **Difference B − A**. Compare the moment the shaded band no longer touches the
  "no difference" line with the moment the p-value drops below α.
- _E-mail subject:_ With the defaults (2.0 % vs. 2.4 %, 5,000 recipients per subject line) press **Send 100 times**.
  In how many of the 100 newsletters is the result significant? Compare that with the theoretical power.
- _E-mail subject:_ Raise the list size until about 80 out of 100 sends are significant. Does it match the
  required number of recipients shown in the power check?

</TryThis>

## How the test decides

The **two-proportion z-test** measures how many standard errors the observed difference is away from zero.
Under the null hypothesis "A and B convert equally", both groups share one pooled rate:

<Formula tex={String.raw`z = \frac{\hat p_B - \hat p_A}{\sqrt{\hat p\,(1-\hat p)\left(\frac{1}{n_A} + \frac{1}{n_B}\right)}}, \qquad \hat p = \frac{x_A + x_B}{n_A + n_B}`} />

The **p-value** is the probability of a difference at least this large _if there were no real difference_.
If it is below the significance level α (often 5 %), the result is called significant.

The **confidence interval** of the difference shows the range of true differences that fit the data:

<Formula tex={String.raw`(\hat p_B - \hat p_A) \pm z_{1-\alpha/2}\,\sqrt{\frac{\hat p_A(1-\hat p_A)}{n_A} + \frac{\hat p_B(1-\hat p_B)}{n_B}}`} />

The two views tell almost the same story: the result is significant almost exactly when the interval no
longer contains zero.

One warning: the p-value line wanders up and down. If you stop the test the first time it dips below α,
you will declare far too many winners. Decide on the duration **before** you start – a later module shows
how to calculate the sample size you need.
