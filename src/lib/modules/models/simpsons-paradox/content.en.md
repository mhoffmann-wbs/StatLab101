<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A website change is tested, but not properly randomised: version **B** is mostly shown to mobile users, version **A**
mostly to desktop users. Desktop visitors convert far better than mobile visitors in general. The result can be
absurd: B beats A in _both_ segments, yet A looks better when you pool all visitors. The cause is the mix of
visitors, not the versions.

<Simulation />

<TryThis>

- Look at the defaults. In the table, who wins on desktop and who wins on mobile? Who wins in the row "All
  visitors"? Read the weighted sums below the chart to see where B's low pooled rate comes from.
- Press **Randomise properly**. Both variants now get the same share of desktop visitors. What happens to the
  pooled rates and to the reversal?
- Start from the defaults and raise B's desktop share step by step. At which share does the pooled winner flip
  from A to B?
- Make B _worse_ than A in both segments (for example desktop 9 % and mobile 2 % for B, with A at 10 % and 3 %).
  Can you find traffic shares where B still wins overall?
- Why does randomising visitors to A and B protect an A/B test from this? Check the shares after pressing
  **Randomise properly**.
- Switch to the example **Trend reversal in a scatter plot**. With the defaults, which way does each group's line
  slope, and which way does the dashed pooled line? Now drag **How far apart the groups are** down to 0 %. What
  happens to the pooled slope, and where does the reversal go?
- Back at 100 %, compare **Pooled** with **Pooled, adjusted for group**. Which of the two is close to the slopes
  inside the groups? Press **New random run** a few times: do the signs hold, and how much do the numbers move?

</TryThis>

## The pooled rate is a weighted average

A variant's overall conversion rate is its segment rates weighted by how much of its traffic each segment makes up.
With a desktop share _w_ for that variant:

<Formula tex={String.raw`\hat p = w \cdot \hat p_{\text{desktop}} + (1 - w) \cdot \hat p_{\text{mobile}}`} />

Each variant has its own weight. With the defaults, A has _w_ = 80 % and B has _w_ = 20 %:

<Formula tex={String.raw`\hat p_A = 0.8 \cdot 10\,\% + 0.2 \cdot 3\,\% = 8.6\,\%, \qquad \hat p_B = 0.2 \cdot 11\,\% + 0.8 \cdot 4\,\% = 5.4\,\%`} />

So B is better within each segment, but most of its visitors come from the segment that converts poorly, and
that drags its average down. The pooled comparison only fits when both variants have the same weights. Randomisation
achieves this on average: every visitor has the same chance of seeing A or B, so both groups contain a similar
share of desktop users.

## A second example: reversal in a scatter plot

The same effect appears with a continuous variable. In the scatter-plot example, each dot is a product, and the three
groups are product categories. Within a category, pricier products sell a little more (the slope is about +0.8 units
per week for each extra €1 in the model behind the data). Across categories the pattern flips: the cheap category
sells the most units and the premium category the fewest. Fitting one line through all dots mixes both effects and
gives a negative slope (about −0.9 with the default data).

The category is a confounder: it drives price and sales at the same time. Once it enters the model as a variable
(`y ~ x + C(group)` in the Python snippet), the slope for price is estimated from comparisons within categories
only and comes back positive, close to the within-group slopes (about +0.7 here). Moving the separation to 0 removes the
confounding, so the pooled and the within-group slopes then agree. Whether the pooled or the adjusted slope is the
right one depends on the question and on the causal story, not on the data alone.

**Takeaway:** compare like with like. When groups differ in their mix, either compare within segments or randomise
properly. A hidden factor tied to the group (a confounder, here the device) can even reverse a trend.
