<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Sort a list of groups by a rate and look at both ends. Shops by return rate, regions by disease rate, landing pages by
conversion rate: the very best and the very worst are mostly the smallest ones. A classic example is cancer rates
across counties. The counties with the highest and the lowest kidney-cancer rates are both mostly small, rural
ones.

Nothing special happens in those places. A rate measured on few cases simply scatters more: its standard deviation is
√(p(1−p)/n), and it shrinks only slowly as n grows. A page with 20 visitors and a true conversion rate of 5 % shows
0 % or 15 % quite easily. A page with 20,000 visitors will always be close to 5 %.

A **funnel plot** makes this visible. Every group is a dot, with its size on the x axis and its rate on the y axis.
The control limits form a funnel that narrows as the groups get bigger. Only dots outside the funnel are surprising.
Below, 80 landing pages all have the same true conversion rate, yet the ranking looks like a contest.

<Simulation />

<TryThis>

- With all 80 pages equal (no real difference), look at the top 5 and the bottom 5. How big are these pages compared
  with the median page? Are they inside the funnel?
- Press **New random run** several times. Does the same page stay on top? Which kind of page does?
- Set **Pages with a real difference** to 3 (rate 1.5×). Are the diamonds found, meaning outside the 99.8 % limits?
  Which diamonds stay hidden, and which small ordinary pages now look even better than them?
- Raise the true conversion rate from 5 % to 20 %. The funnel gets wider in absolute terms, but does the ranking
  still end up with small pages at both ends?
- Count the dots outside the 95 % limits and compare with the readout. With no real difference you expect about 5 %
  of the pages. How many fall outside the 99.8 % limits (about 0.2 %, so usually none)? Check it over many runs: the
  more limits you look at, the more chance hits you get. That is the multiple testing problem.
- Raise the number of pages to 200 and the 99.8 % limits will occasionally catch a page by chance. Why does the
  count of pages outside the 95 % limits grow with the number of pages?

</TryThis>

## Limits that follow the size

If a group has true rate p and n observations, its observed rate has the standard deviation

<Formula tex={String.raw`\mathrm{sd}(\hat p) = \sqrt{\frac{p\,(1-p)}{n}}`} />

With the overall rate p<sub>0</sub> as the centre, the funnel limits are the rates that a group of size n stays within
with a given probability if it is nothing special:

<Formula tex={String.raw`p_0 \pm z\cdot\sqrt{\frac{p_0\,(1-p_0)}{n}}`} />

Use z = 1.96 for the 95 % limits and z = 3.09 for the 99.8 % limits. Because n is in the denominator, the width of
the funnel shrinks with 1/√n: to halve it, you need four times the visitors. These limits use the normal
approximation, so they are rough when n·p<sub>0</sub> is small (say below 10 conversions). Their lower curve is then
cut off at 0 %.

Pages outside the funnel are the ones worth a closer look. A page with an extreme rate inside the funnel is
unremarkable, however good it looks in the ranking.

This matters for A/B tests and segment analyses. If you split your data into dozens of small segments (countries,
devices, campaigns) and celebrate the best one, you will mostly celebrate noise. Before you act on a ranking, plot the
rates against the sizes. Later modules show the related effect of regression to the mean: tomorrow, the top segment
of today will most likely look more average.

**Takeaway:** the highest and the lowest rates come mostly from the smallest groups, because small samples scatter
more. Look at a rate together with its size, and trust only what falls outside the funnel.
