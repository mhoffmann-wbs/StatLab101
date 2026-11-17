<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

The t-test compares means, and a mean is easy to push around: one extreme value drags it away and, at the same time,
inflates the standard deviation. The test then sees a bigger difference but an even bigger noise level, and its verdict
can flip because of a single user.

A **rank test** avoids the problem by throwing the values away and keeping only their order. Sort all users of both
designs together from fastest to slowest and give each one a rank: 1 for the fastest, 2 for the next, and so on. An
outlier can at most be the last rank, no matter whether it took 90 seconds or 900. The **Mann–Whitney U test** (also
called Wilcoxon rank-sum test) then asks whether the ranks of B sit systematically higher or lower than the ranks of A.

Below are the task completion times of 10 users per design. B is faster, so the effect B − A is negative, and both tests
agree. Now add one distracted user to B.

<Simulation />

<TryThis>

- Press **Add an outlier to B**. Compare the two result cards: what happens to the p-value of the Welch t-test, and what
  happens to the p-value of the Mann–Whitney test?
- Look at the ranks row. Which rank does the outlier get, and how much did the rank sum of B change compared with
  before? Now drag the outlier from 180 s down to 80 s: does the rank test notice?
- Look at the pair grid. Count the coloured cells in a row of A: that is the number of B users who were slower than this A
  user. Why does the outlier add only one column of cells, and why can it never add more?
- Press **Reset** and drag a few B dots to the right, over the A dots, until the groups overlap. How do U and the
  estimated P(B &gt; A) move towards the "nothing going on" values 50 and 0.5?
- Press **New sample** a few times, without an outlier. Both tests mostly agree. Is one of them usually a bit more
  convincing (smaller p) on clean, bell-shaped data like this?

</TryThis>

## What U counts

Take every possible pair of one user of A and one user of B: here 10 × 10 = 100 pairs. In how many of them is B the
larger one (the slower user)? That count is the statistic U. Ties count one half. It is exactly what the pair grid
shows, and you can also get it from the rank sum of B, R<sub>B</sub>, with n<sub>A</sub> and n<sub>B</sub> users per group:

<Formula tex={String.raw`U_B = R_B - \frac{n_B(n_B + 1)}{2}`} />

Dividing by the number of pairs gives U<sub>B</sub> / (n<sub>A</sub> n<sub>B</sub>), an estimate of the probability that
a random user of B is slower than a random user of A, P(B &gt; A) (plus half the probability of a tie). 0.5 means no
difference, 0 or 1 means complete separation. This is what the test is really about: not "is the mean larger?", but "is B
typically larger?". Only if the two distributions have the same shape and differ by a shift does this become a
comparison of medians.

If nothing is going on, U is expected to be about half the pairs, and its spread is known from the ranks alone, so a
normal approximation gives the p-value:

<Formula tex={String.raw`E[U] = \frac{n_A n_B}{2}, \qquad \operatorname{Var}(U) = \frac{n_A n_B (n + 1)}{12}, \qquad z = \frac{U - E[U]}{\sqrt{\operatorname{Var}(U)}}`} />

with n = n<sub>A</sub> + n<sub>B</sub>. The calculation above uses a small continuity correction and corrects the variance
for ties.

## When to use which

Reach for a rank test with small samples where the shape of the data is unclear, with **ordinal** data such as ratings
from 1 to 5 (where the distance between 4 and 5 is not really a number), and whenever heavy outliers are a part of your
data. The price is a different question and a bit of power: on clean, normally distributed data the rank test is only
slightly less powerful than the t-test (about 95 % as efficient), but it is also not fooled by outliers.

The t-test is still the right tool when means are what you care about. Revenue per visitor is the classic example: a
few large orders are not noise, they are the money, and a test that ignores how large they are would answer another
question (see the revenue t-test module). With large samples the t-test is also robust against non-normal data, because
the mean of many values is close to normal anyway. For a test that works with any statistic you choose, see the
permutation test module.

**Takeaway:** a rank test replaces values by their order, so one extreme value can change a rank by only one step. It asks
whether B is typically larger, not whether its mean is, and it costs very little power on clean data. Use it for small
samples, ratings and outliers; keep the t-test when the mean is the quantity you care about.
