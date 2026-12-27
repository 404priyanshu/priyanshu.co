---
title: 'Advent of Code 2026, Day 7: Does X Have to Be There?'
date: '2026-12-28'
description:
  'NumPy gave me coordinates for X with 82 more unknowns than equations. A second solve checked whether I could trust
  them.'
---

My first attempt at Part 2 has a line that goes `for line in lines:file = open("input.txt")`.

Somewhere in there I managed to paste a good chunk of the program into itself. The file that actually works is called
`part2_fixed.py`. It starts with `import numpy as np`.

There's a bit of a jump between those two files.

## Looking for a shovel

I had 786 clues. Some gave me a location outright. Others told me how far to move from another place, or that a place
sat halfway between two others.

For Part 1 I kept a dictionary called `known`. Every time I read a clue I could use, I filled in another pair of
coordinates. At the bottom of the file I went back to the top. Eventually I got **SHOVEL at (13156, 13841)**.

For Part 2 I needed X. I tried letting the same loop run until a whole pass added nothing. It stopped at 240 names. No
X.

## A clue reads both ways

Suppose I know A is at 10 and M is at 14 on a number line. The last clue says M is halfway between A and B.

My loop skips that clue. It already knows M.

You can probably tell me B is at 18. The useful bit of the clue survives even after M has an address.

I rewrote each kind of clue as an equation. Here's what one coordinate looks like.

| Clue                     | Equation         |
| ------------------------ | ---------------- |
| A is at 10               | `A = 10`         |
| B is 8 to the right of A | `B - A = 8`      |
| M is between A and B     | `2M - A - B = 0` |

One column per name, one row per clue. The coefficients stay the same for both axes, so I can solve for both in one
call.

```python
b = np.column_stack((right_x, right_y))
coords, _, rank, _ = np.linalg.lstsq(A, b, rcond=None)
print(coords[column["X"]])
# [18726. 13976.]
```

## Could X move?

I printed `A.shape`. **786 rows, 868 columns.** The rank came back as 786. That leaves 82 free directions per axis.

This is where rounding the answer and calling it a day felt a little optimistic. Give least squares the single equation
`a + b = 10` and it'll happily hand back 5 and 5. The pair 3 and 7 fits just as well.

I wanted to know whether I could add up suitably weighted clues so that every name except X cancelled out. If I could,
the right sides of those same clues would give me X directly.

```python
target = np.zeros(len(names))
target[column["X"]] = 1
weights = np.linalg.lstsq(A.T, target, rcond=None)[0]

print(np.linalg.norm(A.T @ weights - target))
# about 4.4e-14
print(np.rint(weights @ b).astype(int))
# [18726 13976]
```

The first number measures how close I got to cancelling everything except one copy of X. It's tiny. I also checked the
original clues against the solved coordinates. The largest discrepancy was under a billionth of a unit.

So there's very good numerical evidence for **X at (18726, 13976)** even though I can't place every point uniquely.

The first file ends with some code to plot all the places and look for an X. I'm quite glad I checked the equations
before going looking for treasure in a scatter plot.

[← Day 6](/writing/advent-of-code-2026-day-6)
