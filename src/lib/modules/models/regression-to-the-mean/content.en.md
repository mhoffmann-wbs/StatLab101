<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Whatever you measure twice is part skill and part luck. The skill is stable, the luck is drawn anew each time. Pick
the sales reps with the best week and you pick the skilled ones, but also the ones who happened to have a lucky week.
Skill comes along into the next week, luck does not.

So the top group of week 1 does worse in week 2 on average, and the bottom group does better, although nobody did
anything. The group means move towards the overall mean. This is **regression to the mean**. The name goes back to
Francis Galton, who noticed that very tall parents have tall children, but on average not quite as tall as themselves.

It is easy to miss, and it fools people into crediting or blaming whatever happened in between: a bonus, a new
process, a coaching programme. Below, 200 reps have two weeks of sales. Nothing changes between the weeks except
luck.

<Simulation />

<TryThis>

- Keep the starting values and look at the arrows. Where does the mean of the top 10 % go from week 1 to week 2, and
  where does the mean of the bottom 10 %? What happens to the overall mean?
- Set the share of luck to 0 %. Then set it to 100 %. In which case do the groups stay where they are, and in which
  do they fall all the way back to the overall mean? What is the correlation r in each case?
- Compare the slope of the least-squares line with the correlation r for several shares of luck. Both weeks have the
  same spread, so the slope is about r. Why does a slope below 1 mean that extreme values are pulled back?
- Tick **Intervention for the bottom group** and leave the true effect at 0. The bottom group "improves" anyway: by
  how much? Press **New random run** a few times to see how stable this is.
- Now tick **Show a randomised control group**. Only half of the bottom group gets the intervention. Compare the
  naive before/after change with the difference between the halves. Which of the two is close to the true effect?
  Set the true effect to +5 and look again.
- Switch **Look at** to **Top performers** and **Bottom performers** and compare the two arrows. Is the effect
  symmetric? Now raise the selected group to 30 % and lower it to 5 %: the more extreme the selection, the stronger
  the pull towards the middle.

</TryThis>

## How strong is the pull?

Write each rep's sales as skill plus luck, with the luck independent between the weeks. The correlation between the
two weeks is the share of the total variance that is skill:

<Formula tex={String.raw`r = \frac{\sigma_{\text{skill}}^2}{\sigma_{\text{skill}}^2 + \sigma_{\text{luck}}^2}`} />

If you measure both weeks in standard units (z-scores), a rep who scored z<sub>1</sub> in week 1 is expected to score

<Formula tex={String.raw`E[z_2 \mid z_1] = r \cdot z_1`} />

in week 2. With r = 0.5, a rep who was 2 standard deviations above average is expected to be only 1 above average
the next week. With r = 1 nothing regresses, with r = 0 the best rep is no better than anyone else next week. The
least-squares line through the scatter plot has about this slope r (both weeks have the same spread), which is why it is flatter than the dashed
line y = x.

Regression to the mean shows up wherever you pick cases because they were extreme: athletes on the cover of a
magazine who play worse afterwards (the "cover jinx"), the best and worst segments of last month that look more
average this month, a team that gets extra attention after a terrible quarter and does better in the next one. If
you act on the extreme cases, you cannot tell the effect of your action from the pull towards the middle. To
separate them, you need a control group that is picked at random from the same extreme cases. It regresses just as
much, so the difference between the groups is the real effect.

**Takeaway:** extreme results are partly luck, and luck does not repeat. Whenever you select the best or worst
cases, expect them to move towards the average next time. Only a randomised control group tells you what your
intervention really did.
