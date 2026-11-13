<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

In the A/B test simulator you saw p-values appear and disappear. But what does one actually mean? Imagine A and B were
**identical**. Chance alone would still make the observed rates differ a little – sometimes in B's favour, sometimes
in A's. The **p-value** is the share of such "nothing is going on" experiments in which the difference is **at least
as large** as the one you observed.

The curve below shows how the difference behaves when A and B are identical (the _null distribution_). Set the
observed difference, then let the computer run thousands of A/A tests and check whether chance really behaves this way.

<Simulation />

<TryThis>

- Move the observed difference until the p-value is about 5 %. Where does the line sit relative to the dashed
  critical value? What changes if you pick α = 0.01 instead?
- Keep the observed difference at +0.8 pp and double the users per group. Why does the curve get narrower, and why does
  the p-value drop?
- Switch to **B better than A**. The p-value halves for a positive difference – which area disappeared? Then set the
  difference to a negative value and see what happens.
- Press **Simulate 1,000 A/A tests** a few times. How close does the simulated share come to the calculated p-value?
  Change the observed difference – the simulations stay, only the highlighting changes. Why?
- Set the observed difference to 0.0 pp. What is the p-value, and what does that tell you?

</TryThis>

## How the p-value is calculated

If both groups convert at the same rate p, the observed difference of the rates is approximately normally distributed
around 0 with the standard error

<Formula tex={String.raw`\mathrm{SE}_0 = \sqrt{\frac{2\,p\,(1-p)}{n}}`} />

You express your observed difference in units of this standard error:

<Formula tex={String.raw`z = \frac{\hat p_B - \hat p_A}{\mathrm{SE}_0}`} />

The p-value is the area under the null distribution beyond z. Two-sided, both tails count; for "B better than A" only
the right tail:

<Formula tex={String.raw`p_{\text{two-sided}} = 2\,\bigl(1 - \Phi(|z|)\bigr), \qquad p_{\text{one-sided}} = 1 - \Phi(z)`} />

The result is called significant when p is below the significance level α – that is, when the observed difference
lies in the rejection region beyond the critical value.

A small p-value means: _this result would be surprising if there were no difference._ It is **not** the probability
that B is no better than A, and it says nothing about how large or how important the effect is. With enough users even
a tiny difference becomes significant.
