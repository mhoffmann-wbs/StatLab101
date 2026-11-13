<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Many outcomes are yes/no: a visitor buys or doesn't, an email gets clicked or ignored, a free throw goes in or misses. A single
trial like this is called a **Bernoulli trial**: success with probability p, failure otherwise. Count the successes in n independent
trials and you get the **binomial distribution**. Below, a shooter hits each free throw with probability p and takes n shots per session.
The dots show the exact probability of each number of hits; the bars show how often that number actually came up in your simulated sessions.

<Simulation />

<TryThis>

- Set **n = 1** and run 1,000 sessions. There are only two possible results, 0 and 1. How does the share of 1s compare with p?
- Keep n = 20 and compare **p = 0.5** with **p = 0.1**. Which one is symmetric? Where does the other pile up, and where does its tail stretch?
- Set p = 0.3 and push n up to 100. What shape does the distribution take, and how do the mean and the spread change?
- With n = 20 and p = 0.3, choose **at least k** and move k to 10. How likely are 10 or more hits? Does the simulated share agree after a few thousand sessions?
- Change p and watch the shaded band around the mean. For which p is the spread largest at a fixed n?

</TryThis>

## The key formulas

A Bernoulli trial X takes the value 1 (success) with probability p and 0 otherwise:

<Formula tex={String.raw`P(X = 1) = p, \qquad P(X = 0) = 1 - p`} />

The number of successes in n independent trials follows the binomial distribution. There are C(n, k) different ways to
arrange k successes among n trials, and each arrangement has the same probability:

<Formula tex={String.raw`P(X = k) = \binom{n}{k}\, p^{k}\,(1-p)^{\,n-k}, \qquad k = 0, 1, \dots, n`} />

Its mean and variance follow from adding up n independent Bernoulli trials:

<Formula tex={String.raw`\mathbb{E}[X] = n\,p, \qquad \operatorname{Var}(X) = n\,p\,(1-p), \qquad \sigma = \sqrt{n\,p\,(1-p)}`} />

The mean grows in proportion to n, the standard deviation only with √n. The spread is largest at p = 0.5 and shrinks towards 0 as p
approaches 0 or 1. For p far from 0.5 and small n the distribution is skewed; for larger n it becomes more and more bell-shaped.

In A/B testing the number of conversions among n visitors is binomial, with p as the true conversion rate. That is why
conversion rates vary from sample to sample, and why the standard error of a rate is √(p(1−p)/n).

**Takeaway:** the binomial distribution counts successes in n independent yes/no trials. It is centred at n·p, its spread is √(n·p·(1−p)),
and for larger n it looks like a bell curve.
