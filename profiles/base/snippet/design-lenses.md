---
description: Structural pass through four design lenses
aliases:
  - lenses
---

Run a structural pass through four lenses:

- Check whether a higher-level abstraction would make the problem disappear.
- Keep modules deep with narrow interfaces, and keep I/O and caller-owned authority visible.
- Make problematic implicit state machines explicit where that simplifies the design.
- Align the code around real reasons to change together, and look for the one fix behind several problems instead of patching special cases one by one.
