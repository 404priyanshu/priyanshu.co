---
title: 'Advent of Code 2026, Day 6: Putting a Grid Back Together'
date: '2026-12-28'
description:
  'Recovering a 41 by 41 grid from a list of wires, then using three known lights to put the rest on the map.'
---

Light 2026 is on a grid with only 1,681 lights. That ruled out one very convenient way of finding it.

All I had to go on was a list of wires. The first line, `1224-991`, tells me those two lights are next to each other. It
says nothing about which way to turn.

## Four lights give themselves away

I added each wire to both ends of a neighbour list, skipping duplicates. In a square grid an interior light has four
neighbours, a light along an edge has three, and a corner has two.

That last group gave me four starting points for a breadth-first search. Each search tells me the fewest wires I'd have
to follow to reach every other light from that corner.

Part 1 asks for the middle. I looked for a light with the same distance in all four searches and got **887**.

For Part 2 I needed to put the whole thing back together. I could throw away half the searches.

## Two corners are enough

Call one corner A. The other corners are 40, 40 and 80 wires away. Pick either of the two nearer ones as B and pretend A
and B are the top left and top right.

There are 41 lights along that edge. I nearly want to write 41 in the next bit, but there are only 40 gaps.

For a light at row `r`, column `c`, counting from zero, the two walks cost

```text
from A = r + c
from B = r + (40 - c)
```

Add the walks and the column disappears. Together I've covered the whole width once and walked down to my row twice.

```python
r = (dist_a[light] + dist_b[light] - 40) // 2
c = dist_a[light] - r
```

## Which way is down?

Here are the four rows of my reconstructed grid that I actually needed, with the three map positions I was given.

| Light | Row | Column | Map (x, y) |
| ----- | --: | -----: | ---------- |
| 1     |  27 |     36 | (47, 30)   |
| 2     |   9 |      7 | (29, 59)   |
| 3     |  36 |     31 | (56, 35)   |
| 2026  |  10 |     13 | ?          |

My Python file solves two simultaneous equations for each axis. Looking at the table afterwards, I could have done this
particular one in my head.

Subtract the row from x. I get 20 every time. Add the column to y. I get 66 every time.

So in the orientation I happened to pick, `x = 20 + r` and `y = 66 - c`. Light 2026 goes at **(30, 53)**.

I like that I got to pick an arbitrary corner and call it home. The three lights with known addresses sorted out the
directions for me.

[← Day 5](/writing/advent-of-code-2026-day-5) · [Day 7 →](/writing/advent-of-code-2026-day-7)
