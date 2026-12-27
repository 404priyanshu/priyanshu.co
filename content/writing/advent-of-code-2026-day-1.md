---
title: 'Advent of Code 2026, Day 1: Six Outliers in a Dusty Shed'
date: '2026-12-03'
description:
  'Solving Advent of Code 2026 Day 1 with quick-and-dirty Python, noticing a few things my own code got away with, and
  graphing the input to see how the puzzle was actually built.'
---

Day 1 is done, both stars. Twenty-two to go.

Like last year, Advent of Code runs for 12 days instead of the old 25: one puzzle a day from December 1 to December 12,
two stars each. I want to write short notes on each one while the code is still fresh.

Puzzles unlock at midnight US Eastern, which is 10:30 AM in India, so I get to read them over breakfast.

## The puzzle in plain English

Bad weather grounded the planes, so the elves are sending a train down an old rail line to gather parts before
December 12. Day 1 starts in a dusty storage shed full of crates and bins, each stamped with an ID number. The elves
lost the sheet that says what each ID means.

- **Part 1:** Find the 3 IDs that show up the **most** often, and multiply them together.
- **Part 2:** Find the 3 IDs that show up the **least** often, and multiply those instead.

## A small detail in the example

The sample input has 21 lines and 6 unique IDs. Counted up, it forms a neat staircase:

| ID  | Appearances |
| --- | ----------- |
| 57  | 6           |
| 43  | 5           |
| 76  | 4           |
| 78  | 3           |
| 45  | 2           |
| 55  | 1           |

One small detail in the prompt: it lists the top three as `76, 57, and 43`, even though their counts actually go `57`
(6), `43` (5), `76` (4).

It doesn't matter, because the answer is a product (`76 × 57 × 43 = 186276`), and the same goes for the rare end
(`55 × 45 × 78 = 193050`). It only matters if you read the list as a ranking and try to match it.

## What I actually wrote

When a puzzle opens, I don't try to be clever. I just want the right number on screen fast, so I wrote the most literal
Python possible.

First, read the file and count every ID:

```python
f = open("input.txt")
text = f.read()
f.close()

numbers = []
for x in text.split():
    numbers.append(int(x))

counts = {}
for num in numbers:
    if num in counts:
        counts[num] = counts[num] + 1
    else:
        counts[num] = 1
```

Then loop three times, grab the highest count, and delete it before the next pass:

```python
top_three = []

for i in range(3):
    best_id = None
    best_count = 0

    for num in counts:
        if counts[num] > best_count:
            best_count = counts[num]
            best_id = num

    top_three.append(best_id)
    del counts[best_id]

answer = top_three[0] * top_three[1] * top_three[2]
```

Three quick passes over 500 keys finishes instantly.

For Part 2, I did what most people do on Day 1: duplicated the file, renamed `best` to `worst`, flipped `>` to `<`, and
set `worst_count = 999999999` so the first ID would always win. That gave me `112`, `332`, and `589`.

Both products (`52416072` and `21901376`) passed on the first try.

## Three things my code quietly got away with

Reading the script back afterward, a few lines were doing more work than I realized:

- **`text.split()` dodged a crash.** The file ends with a trailing newline. Using `text.split("\n")` would have left an
  empty `""` at the end and blown up `int("")` with a `ValueError`. Plain `split()` skips whitespace and empty strings
  automatically.
- **`>` picked a hidden tie-breaker.** Because strict `>` never replaces a tied leader, Python's dict insertion order
  quietly gives ties to whichever ID showed up first. The prompt never mentions ties, which made me wonder if I got
  lucky at the cut-off.
- **`del counts[best_id]` used up the data.** Deleting winners works in a throwaway script, but it's why I had to
  duplicate the file for Part 2. Mutating your only copy of the parsed data is an easy way to ship a silent bug on a
  harder day.

Cleaning it up into one file without touching `counts` takes three lines:

```python
ranked = sorted(counts, key=counts.get)  # rarest first

part1 = ranked[-1] * ranked[-2] * ranked[-3]
part2 = ranked[0] * ranked[1] * ranked[2]
```

Same answers, one script, nothing deleted.

## Graphing the input gave away the trick

I still wanted to know about that tie-breaker, so I counted the counts to see what the whole input actually looked like.

<ArticleFigure
  src="/assets/writing/advent-of-code-2026-day-1/count-histogram.svg"
  alt="An animated dot chart of my Day 1 input with one dot per ID, 500 in all, stacked in columns by how many times each ID appears, from once on the left to seven times on the right. Three tall grey columns fill up row by row: 162 IDs at 3, 182 at 4, and 150 at 5. Then dashed cut-off lines appear on both sides, and six dark dots show up at the edges: 112, 332, and 589 at 1 and 2 appearances for Part 2, and 914, 162, and 354 at 6 and 7 appearances for Part 1."
  caption="One dot per ID. 494 of my 500 IDs appear 3 to 5 times. The six dots outside the dashed lines are the two answers."
  width="520"
  height="258"
  size="compact"
/>

There is nothing random about that chart. Out of 1,987 lines and 500 distinct IDs (100 to 999), **98.8% of them** sit in
a flat wall of 3, 4, or 5 appearances. Then exactly three IDs sit below the wall and exactly three sit above it.

That settles the tie question right away:

- **Top cut-off:** 3rd place has `6` appearances; 4th place drops to `5`.
- **Bottom cut-off:** 3rd place has `2` appearances; 4th place jumps to `3`.
- **Inside the top 3:** `162` and `354` tie at `6`, just like the worked example. Both make the cut, so order changes
  nothing.

## Before Day 2

Two quick habits I want to carry forward:

- **Always glance at the input distribution.** Thirty seconds of counting the counts told me more about this puzzle than
  the prompt did.
- **Keep the parsed data intact.** Before duplicating a file for Part 2, check if it's just a second question over the
  same structure.

Eleven days left. See you on Day 2.

[Day 2 →](/writing/advent-of-code-2026-day-2)
