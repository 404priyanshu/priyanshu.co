---
title: 'Advent of Code 2026, Day 4: Eighteen Blanks I Could Leave Alone'
date: '2026-12-28'
description:
  'How 4,015 short strings became one repeating program, and why finding its length still left eighteen instructions
  unknown.'
---

The first line of my input is `r??r`. I can get away with a program one instruction long. Just keep printing red.

The second line is `b?`. Same trick, different colour.

Join them and suddenly the two programs disagree.

## How short can I make it?

I'm given the output of a repeating set of instructions. Some colours have been rubbed out, so a `?` is a spot where I
can put whatever I like. I want the shortest loop that could have printed what I can still see.

Take those first two lines together, `r??rb?`. Try a loop of length two by writing the output in pairs.

```text
slot  0  1
      r  ?
      ?  r
      b  ?
```

Read down the first column. Red and blue both want slot zero. The question mark in the middle happily agrees with each
of them, which is exactly why comparing neighbouring rows alone would give me the wrong answer.

A length of three works. `rb?` repeated twice covers everything I know. The third instruction can be anything.

## What survived the jump to Part 2

For Part 1 I tried lengths starting at one for each line. For every position I checked every later position a whole
number of loops away. The first length without a clash won. Across 4,015 lines those lengths added up to **7,956**.

Part 2 joins the lot. I now have 20,000 characters. For a candidate length of one, my old nested loops would visit
`199,990,000` pairs before moving on. I'd even keep checking after I'd found a clash.

I really only need to remember the first colour I see in each column.

```python
def fits(code, length):
    seen = {}
    for i, colour in enumerate(code):
        if colour == "?":
            continue
        slot = i % length
        if slot in seen and seen[slot] != colour:
            return False
        seen[slot] = colour
    return True
```

## The last row is short

My first working length was **1,768**. Divide 20,000 by that and you get eleven complete rows and another 552
characters. I'd have skipped the answer entirely if I'd only tried divisors of 20,000. The recording can end halfway
through a loop.

Then I printed `len(seen)` for the winning length.

`1750`.

Of the 20,000 characters, 13,398 were question marks. Eighteen entire columns had been rubbed out, all the way down. I
could tell you exactly how long the shortest program was and still have no idea what it printed in those eighteen spots.

[← Day 3](/writing/advent-of-code-2026-day-3) · [Day 5 →](/writing/advent-of-code-2026-day-5)
