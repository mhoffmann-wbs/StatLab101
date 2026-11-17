<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A chart is an argument. The numbers behind it can be perfectly correct and the picture can still send you to the
wrong conclusion, because a few design choices decide what the eye notices: where an axis starts, which stretch
of time is shown, how many axes there are. None of the tricks below needs a false number.

Pick a trick and compare an honest chart with a misleading one built from the same data. For each trick the page
tells you what the eye concludes and what is actually true. All data here are fictional.

<Simulation />

<TryThis>

- **Cut-off axis:** with the axis start at 10 %, bar B looks four times as high as bar A. Drag the start down to 0
  step by step. At which start does the picture stop being dramatic? What does the lie factor read at the end?
- Set the start to 9 %. The bars still differ a lot visually, although the difference in the data has not changed.
  Why does a bar chart suffer from a cut-off axis more than a dot or a line would?
- **Cherry-picked window:** press **Find the steepest drop**. Read the right-hand chart as if it were the whole
  story, then look at the left chart. What does the trend inside the window say, and what does it say over five
  years?
- Press **Find the steepest rise**, then shorten the window to 3 months. Press **New random data** a few times: can
  you always find a window that "proves" growth, and another that "proves" decline?
- **Two y-axes:** press **Make the lines overlap**. Then move **Right axis: maximum** until the lines drift apart.
  Which part of the picture changed, and which part of the data?
- In the honest chart both series are indexed to 100. Do they still look like one causes the other? The
  correlation is high, so why does it not mean anything here?

</TryThis>

## What the eye sees, what is true, how to check

**Cut-off axis.** A bar's height is supposed to be proportional to its value, so the axis has to start at zero.
If it starts at 10 %, the bars show the difference of 0.6 percentage points, not the rates. The eye reads the
ratio of the heights: 4 to 1, while the data say 10.8 to 10.2, which is about 6 % more. _How to check:_ read the
first number on the y-axis before you look at the bars.

**Cherry-picked window.** Any noisy series goes up and down, even when it slowly rises overall. Show only the
months that fell and it looks like a crisis, show only the months that rose and it looks like a boom. Zooming
into a window also stretches the y-axis, which makes small wiggles look large. _How to check:_ ask for the full
time range, and ask why this start and end date were chosen.

**Two y-axes.** With two independent scales you can stretch each line until they lie on top of each other, so
any two series that both trend upward look "connected". Their shared direction is a shared trend over time, and
a shared trend alone is not evidence of a link (see correlation). _How to check:_ be suspicious of every
chart with two y-axes, and ask for the series on one axis, indexed or in separate panels.

Two more classics, not shown here: **3D pie charts** tilt the pie, so slices at the front look bigger than equal
slices at the back; and **icons or areas scaled by one dimension**: doubling the height of a picture also doubles
its width, so the area is four times as large while the value is only twice as large.

## The lie factor

Edward Tufte measured the distortion of a graphic with the **lie factor**: the size of the effect as shown in the
graphic divided by the size of the effect in the data.

<Formula tex={String.raw`\text{lie factor} = \frac{\text{effect shown in the graphic}}{\text{effect in the data}}, \qquad \text{effect} = \frac{\text{B} - \text{A}}{\text{A}}`} />

An honest chart has a lie factor of 1. In the bar chart the effect shown is the relative difference of the bar
heights, the effect in the data is the relative difference of the values. A lie factor far above 1 means the
graphic exaggerates, one far below 1 means it plays the difference down.

**Takeaway:** before you believe a chart, check the axis start, ask for the whole time range, and be wary of two
y-axes. The same numbers can tell opposite stories, so the question is never only "what do the data say" but
also "how were they drawn".
