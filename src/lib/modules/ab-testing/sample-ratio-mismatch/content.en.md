<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

You planned a 50/50 split, but the counts come out as 50,700 visitors in A and 49,300 in B. A small difference, and
chance alone never splits visitors perfectly. But is it _that_ small? Under a correct split, the count in A is
binomial, so you can test the deviation with a **chi-square goodness-of-fit test**, the one-sample cousin of the test
in the module on [several variants](../multiple-variants/).

With many visitors, even a small imbalance is clearly not chance. Such a **sample ratio mismatch (SRM)** usually means
something broke. Say variant B's page loads more slowly and some visitors leave before they are counted, or a
redirect loses users. The visitors who go missing are not a random subset, so the comparison of conversion rates
becomes biased, even if no one touched the data afterwards.

The simulation below has no real effect at all: both variants convert at 10 %. Let B lose a few visitors and watch
the SRM check and the conversion comparison. Because the check runs on every test, teams often use a strict threshold
such as p &lt; 0.001.

<Simulation />

<TryThis>

- Set **B loses visitors** to 0 % and the visitors to 1,000. Press **New run** ten times: how far from 50/50 do the
  counts drift by chance? Now try 1,000,000 visitors. Does the absolute gap grow or shrink, and what about the share?
- Keep the loss at 3 % with 100,000 visitors and press **New run** a few times. Is the SRM detected? Look at the share
  in A: it is only about 0.75 points off 50 %. Then try 1 %: how often is it caught now?
- Reduce the visitors to 10,000, keeping the 3 % loss. Does the SRM check still catch it, and how often? Use **Run
  1,000 tests** to find out.
- With 3 % loss and 100,000 visitors, compare **impatient visitors** and **random visitors**. What happens to the
  conversion rates of B, and who wins the conversion comparison? Which kind of loss is the more dangerous one, even
  though both trigger the SRM alarm?
- Run 1,000 tests with 0 % loss and then with 3 % impatient loss. Compare the share flagged as SRM and the share of
  false winners. With 0 % loss, about 0.1 % of all tests are flagged and about 2.5 % show B as a winner.
- Switch the split to **90 / 10** with 0 % loss: do the counts still pass the check? Then add a 5 % loss. How
  sensitive is the check now?

</TryThis>

## How the check works

Under a correct split the expected counts are the total times the planned share. The chi-square statistic adds up
how far each observed count is from its expected count, relative to the expected count:

<Formula tex={String.raw`E_A = n\cdot s_A,\quad E_B = n\cdot s_B,\qquad \chi^2 = \sum \frac{(O-E)^2}{E}`} />

With two groups it has df = groups − 1 = 1 degree of freedom. A large χ² gives a tiny p-value: the observed split
would almost never happen under the planned one. In your 50,700 vs 49,300 example, χ² = 9.8 with p = 0.0017, which
is on the edge. The same shares with 10 times more visitors would be hopeless for chance.

What should you do in practice?

- **Check SRM first**, before you read any effect. If the split is broken, the conversion comparison cannot be trusted.
- **If it fires, find the bug.** Look at redirects, page load times, bot filtering, and browsers or devices that
  drop out of one variant. Fix it and restart the test. Do not try to correct the numbers afterwards.
- **Use a strict threshold** such as p &lt; 0.001. You run the check on every test, so with 0.05 one in twenty healthy
  tests would raise a false alarm. A real SRM, in contrast, usually gives a p-value far below 0.001.

**Takeaway:** a sample ratio mismatch means your groups are no longer comparable. Test the split with a chi-square
goodness-of-fit test before you trust any result, and when it fires, fix the bug instead of reading the effect.
