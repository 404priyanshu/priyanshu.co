---
title: 'Advent of Code 2026, Day 2: Five Steps Short of Perfect'
date: '2026-12-28'
description:
  'A repeated colour costs a full lap. Counting the steps I lost gave me a way to check my greedy Python solution.'
---

The first two letters in my input are `ov`. I start on red, move one step to orange, then four more to violet. So far,
so good.

A little further down there's an `oo`. How far is orange from orange?

Six.

## The line I got right by accident

The colours go around in a circle, `r o y g b v`, and I have to move at least once for each letter. Here's the inner
loop from my first file.

```python
steps = 0
while True:
    position = position + 1
    steps = steps + 1
    if colors[position % 6] == letter:
        break
```

I move first and check afterwards. Swap those two things around and the second `o` is free. On my 1,012 letters the loop
gives me **3,660 steps**.

For Part 2 I get to rearrange the letters to travel as far as possible. I counted them up, then kept picking the
furthest colour I still had left. This time I used subtraction, so I had to put the full lap back in by hand.

```python
distance = (colors.index(letter) - position) % 6
if distance == 0:
    distance = 6
```

## Where did the five steps go?

Six steps per letter would give me `1,012 × 6 = 6,072`. My code printed `6067`. I went back and grouped consecutive
picks.

| Colour | Copies | First move | Steps lost |
| ------ | -----: | ---------: | ---------: |
| Red    |    163 |          6 |          0 |
| Violet |    161 |          5 |          1 |
| Green  |    250 |          4 |          2 |
| Yellow |    195 |          5 |          1 |
| Orange |    243 |          5 |          1 |

Once I land on a colour, every remaining copy of it is worth six. That explains the long runs. The jump from violet to
green costs me an extra step because there's **no blue** anywhere in my input.

I still wanted to know if a clever rearrangement could get me `6068`.

Imagine walking backwards around the same circle. Every time I take five steps forward, I could have reached the same
spot by taking one step back. Four forward costs me two backwards. A full lap costs me zero.

So the last column is also a perfectly good backwards walk. It starts at red and has to visit orange at some point.
Going backwards, that's `r → v → b → g → y → o`, five steps at the very least.

There's my upper bound. Any order loses at least five steps, and mine loses exactly five. I can stop fiddling with the
greedy bit.

[← Day 1](/writing/advent-of-code-2026-day-1) · [Day 3 →](/writing/advent-of-code-2026-day-3)
