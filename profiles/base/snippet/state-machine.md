---
description: Make problematic implicit state machines explicit
---

Look for implicit state machines: places where flags, coupled fields, or ordering rules hide states and transitions. Identify the ones that cause bugs, invalid combinations, or extra complexity, and, where an explicit model simplifies the design, make their states and transitions explicit when you're editing code, or propose that model when you're not.
