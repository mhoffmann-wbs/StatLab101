<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Instead of one new headline you test three at once: A (the current one), B and C. Comparing every pair would turn
into a lot of tests, so you first ask a bigger question: **does the variant matter at all?** The **chi-square test**
answers it by comparing the conversions you observed with the counts you would _expect_ if all variants converted
equally well.

Here you set the true rates. Only variant C is truly better. Run an experiment and see how the statistic is built,
how it compares with its null distribution, and why finding out _which_ variant differs is a second, trickier step.

<Simulation />

<TryThis>

- With the default settings (only C is better) press **Run experiment** several times, with a **New random run** in
  between. How often is the overall test significant? How often does C vs A come out significant?
- Set all rates to 10 % and press **Repeat 1,000 times**. The overall test raises a false alarm in about 5 % of the
  runs. How often does at least one _uncorrected_ pairwise test do so? And with Bonferroni?
- Switch to **5 variants** (all rates equal) and repeat again. What happens to the uncorrected false-alarm rate?
- Switch to **2 variants** and compare the χ² with the z-value of the A/B simulator: χ² = z². Both tests give the same
  p-value.
- Look at the contribution column: which variant drives a significant χ²? Does it always have the highest rate?

</TryThis>

## How the statistic is built

For each cell of the table, compare the observed count O with the expected count E under "all variants are equal":

<Formula tex={String.raw`E = \frac{\text{row total}\cdot\text{column total}}{\text{grand total}}, \qquad \chi^2 = \sum \frac{(O-E)^2}{E}`} />

The sum runs over all cells, converted and not converted, so each variant contributes through two cells. If the
variants are really equal, χ² follows a chi-square distribution with

<Formula tex={String.raw`\mathrm{df} = (\text{rows}-1)(\text{columns}-1) = k-1`} />

degrees of freedom for k variants. The p-value is the area beyond your χ². For two variants χ² equals z² of the
two-proportion z-test.

If you then run m pairwise tests, each at level α, the chance of at least one false alarm is about 1 − (1 − α)^m. The
**Bonferroni correction** tests each pair at

<Formula tex={String.raw`\alpha_{\text{pair}} = \frac{\alpha}{m}`} />

which keeps the overall false-alarm rate at or below α.

A significant χ² says that the variants are **not all the same** – not which one is best. Testing many pairs needs a
correction, otherwise some "winner" is often just chance.
