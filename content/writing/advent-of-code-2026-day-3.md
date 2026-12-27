---
title: 'Advent of Code 2026, Day 3: Which Corner Do I Start From?'
date: '2026-12-28'
description:
  'Counting tilted squares on a grid of trees with a quarter turn, two set lookups and a careful choice of starting
  edge.'
---

My Part 2 answer was **2,544**. It's divisible by four, which is a deeply unhelpful thing for a number to be when you're
wondering if you've counted every square four times.

## The easy 418

My map is 141 rows by 141 columns. There are 1,688 trees, each marked with a `#`. I need four trees at the corners of a
square. Whatever grows inside it can stay there.

For Part 1 the sides run along the grid. I picked a tree as the top left corner, tried every side length that fit, and
checked the other three spots. That gave me **418** squares.

Then the squares could tilt. I lost my nice obvious top left corner.

## Take two trees for a walk

Here's a tiny example. Rows increase as you go down the page.

```text
    0 1 2 3
0   . A . .
1   . . . B
2   D . . .
3   . . C .
```

To get from A to B I go down one and right two. Turn that step clockwise by a quarter turn and I go down two and left
one. Take that step from B to get C, and from A to get D.

In row and column order the turn is `(dr, dc) → (dc, -dr)`. I already have A and B, so all that's left is a pair of
lookups.

```python
for r1, c1 in trees:
    for r2, c2 in trees:
        dr, dc = r2 - r1, c2 - c1
        if dc > 0 and dr >= 0:
            c = (r2 + dc, c2 - dr)
            d = (r1 + dc, c1 - dr)
            if c in tree_set and d in tree_set:
                count += 1
```

The set takes care of the map boundaries too. A tree at row `-1` simply won't be in it. With a Python list I'd be
looking at the last row.

## One strict sign, one lazy one

Walk clockwise around the little square. AB goes down and right, BC down and left, CD up and left, DA up and right. Only
AB passes both tests.

Now straighten the square. The top edge goes right, the next one goes straight down. If I let `dc` equal zero, both
would qualify. If I made `dr` strictly positive, neither would.

That gave me a useful check. The `dr == 0` cases should reproduce all 418 squares from Part 1. They do. The other
**2,126** are tilted.

I'm keeping the answer as it is.

[← Day 2](/writing/advent-of-code-2026-day-2) · [Day 4 →](/writing/advent-of-code-2026-day-4)
