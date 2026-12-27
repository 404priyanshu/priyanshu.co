---
title: 'Advent of Code 2026, Day 5: The Calculator That Couldn’t Reach 1195'
date: '2026-12-28'
description: 'Nine buttons, four digits and a Python set. I counted the displays I could reach and found the first gap.'
---

I can get 7 on a calculator that has no 7 key. I turn it on, leave the display at zero and press `[0->7]`.

That was one of the easier numbers. I still can't get 1195.

## Nine buttons

My calculator has two digit keys, `[9]` and `[2]`. They append a digit. I can also multiply by six or nine, divide by
three and round down, backspace, replace every 1 with a 9, replace every 0 with a 7, or press `[oct]`.

That last one deserves a small detour.

```python
if button == "oct":
    return int(oct(value)[2:])
```

Press `[9]` and then `[oct]`. Nine in octal is written `11`, so the display now reads `11`. Press `[1->9]` and I get
`99`. I could also have pressed `[9]` twice and gone for tea.

Both routes count once between them. I'm adding up the different numbers I can see on the display.

## Three presses

I kept two sets. `current` held the numbers I could make in exactly this many presses. `reachable` held everything I'd
seen so far, including zero.

| Presses allowed | Distinct displays so far |
| --------------: | -----------------------: |
|               0 |                        1 |
|               1 |                        4 |
|               2 |                       18 |
|               3 |                       89 |

That first jump is tiny. From zero, six of my nine buttons leave me staring at zero. The others give me 2, 7 and 9.

After three presses the sum was **23,815**.

## As many presses as I like

Part 2 gives me a four-digit display. If a button would take me past 9999, nothing happens.

This time I can forget how many presses it took to get to `99`. Whichever way I got there, the same nine things can
happen next.

```python
reachable = {0}
to_check = [0]

while to_check:
    value = to_check.pop()
    for button in buttons:
        result = press(button, value)
        if result <= 9999 and result not in reachable:
            reachable.add(result)
            to_check.append(result)
```

Even if I get every single number, that's only 90,000 calls to `press`. An overflowing button would send me back to the
number I'm already checking, so skipping it is fine.

The stack emptied at **8,361** displays. They added up to **38,437,889**.

I was curious how far I could count before I got stuck.

```python
print(min(set(range(10000)) - reachable))
# 1195
```

Every single number from 0 through 1194 is in there. That's a surprisingly long run for a calculator with two digit
keys.

[← Day 4](/writing/advent-of-code-2026-day-4) · [Day 6 →](/writing/advent-of-code-2026-day-6)
