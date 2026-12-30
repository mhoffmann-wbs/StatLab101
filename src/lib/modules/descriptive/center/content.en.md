<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

"The average salary" can mean very different things. Add up all salaries and divide by the number of people and you get
the mean. Line everyone up by pay and take the person in the middle and you get the median. The most common salary is
the mode. For tidy data they agree, but one extreme value can pull them apart.

<Simulation />

The simulation has a second example, **shoe sizes** (switch it at the top of the panel). A shop has to decide which size to stock most of, and each dot is one customer. The sizes form two groups, so the mean lands on a value that is not even a whole size and that almost nobody wears. The median sits in between, and only the mode points at the size that is bought most.

The simulation has a third example, **house prices**. Each dot is one house sold in a town last year. Every price is different, so there is no mode, unless you group the prices into classes of equal width (**Bins**). The most frequent class is then the modal class, and it can move when you change the class width. A new luxury development shows how a mean can jump while the typical house stays the same price.

<TryThis>

- Press **Add the CEO** and compare the mean and the median with the start data. Which one jumped, and by how much?
- Press **Reset**, then drag one dot far to the right. Which of the three lines follows it, which one hardly moves?
- Look at the sorted list. With 15 employees the median is the 8th value. Add one salary so that n is 16: how does the
  median change, and what is it now made of?
- Build two clusters, for example five low and five high salaries with nothing in between. Is the mean a typical salary
  here? Is the median?
- Remove salaries until every value occurs only once. What happens to the mode? Why is the mode more useful for
  categories or shoe sizes than for salaries in euros?
- _Shoe sizes:_ Look at the mean and at how many customers wear the nearest whole size. Could the shop stock the mean? Which size should it stock instead?
- _Shoe sizes:_ Drag dots from the right group to the left one until the mode changes or ties. How do the mean and the median react, and how does the mode?
- _House prices:_ Choose different **Bins** widths (€25k, €50k, €100k). Does the modal class stay the same? What does that say about the mode of continuous data?
- _House prices:_ Press **Add a new luxury development** and compare the mean and the median with the start data. Which one jumped? How would a headline about the average price read, and is it fair to the typical house?

</TryThis>

## Three ways to say "typical"

The mean is the sum divided by the number of values. The median is the middle value of the sorted data, or the average
of the two middle values when n is even:

<Formula tex={String.raw`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i, \qquad \tilde{x} = \begin{cases} x_{((n+1)/2)} & n \text{ odd} \\ \dfrac{x_{(n/2)} + x_{(n/2+1)}}{2} & n \text{ even} \end{cases}`} />

Here x₍₁₎ ≤ x₍₂₎ ≤ … ≤ x₍ₙ₎ are the sorted values. The mode is the value that occurs most often. There can be several
modes, or none if every value occurs only once.

Every value enters the mean with the same weight, so a single huge value shifts it a lot. The median only depends on
the order of the values: it does not matter how far the largest one is from the rest. The mode ignores size
altogether and only counts.

## Takeaway

The mean is sensitive to extreme values, the median is robust. For skewed data such as incomes, report the median, or
both. Use the mode when you want the most common value, especially for categories and counts.
