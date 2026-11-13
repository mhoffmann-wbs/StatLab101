<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

How many different ice-cream cones can you order? It depends on two questions: does the order of the scoops matter (vanilla on top of chocolate is not the same cone as chocolate on top of vanilla), and may a flavour appear twice? Those two yes/no questions give four counting cases. Below you pick the flavours n and the scoops k, and every possibility is listed as a row of coloured circles.

<Simulation />

<TryThis>

- Set **n = 4, k = 2**, repeats **off**. Compare "order matters" with "order ignored". Why is the second count exactly half of the first? (Every pair of different flavours can be arranged in 2! = 2 ways.)
- Now turn **repeats on**, with order ignored. Which new possibilities appear compared with repeats off? How many are there, and why does it match C(n, 2) + n?
- Set **n = 12** and **k = 6** with order and repeats both on, then compare it with the other three cases in the table. How far apart are they on the logarithmic chart?
- Hover over the chart: each step in k multiplies the count with repetition by n. What does that look like on a log axis?
- A lottery draws 6 numbers out of 49, without order and without repeats. How many tickets are there? Which cell of the table is that? (See the box under the chart.)
- A PIN with 4 digits corresponds to n = 10, k = 4, order and repeats on. Which formula gives its 10,000 possibilities?

</TryThis>

## The four counting formulas

Choose k items from n. With order and with repetition, every one of the k positions can hold any of the n items:

<Formula tex={String.raw`n \cdot n \cdots n = n^{k}`} />

With order but without repetition, each pick leaves one item fewer, so the choices shrink from n down to n − k + 1:

<Formula tex={String.raw`n\,(n-1)\cdots(n-k+1) = \frac{n!}{(n-k)!}`} />

If the order is ignored, every selection of k different items was counted k! times, once per arrangement. Dividing by k! gives the binomial coefficient:

<Formula tex={String.raw`\binom{n}{k} = \frac{n!}{k!\,(n-k)!}`} />

Without order but with repetition, the count is a binomial coefficient with a shifted top number:

<Formula tex={String.raw`\binom{n+k-1}{k}`} />

The last formula is the least obvious one. Writing a selection as k scoops and n − 1 dividers between the flavours turns the problem into choosing which of the n + k − 1 symbols are scoops. The factorial n! grows faster than any power, which is why all four counts explode so quickly as n or k increases. The binomial coefficient C(n, k) is the same number that appears in the binomial distribution, where it counts the ways to place k successes among n trials.

**Takeaway:** ask two questions, does order matter and may items repeat, then pick the matching formula: n<sup>k</sup>, n!/(n−k)!, C(n+k−1, k) or C(n, k). Counts grow so fast that listing everything stops being possible after a few steps, which is why we use formulas.
