---
description: Deep modules with coherent ownership and smaller interfaces
---

Make each module deep: a simple interface hiding a lot of behavior. If deleting a module would only push its complexity back onto its callers, it's earning its place; if nothing would be lost, consider merging it away. Put each concept, its invariants, and its ordering rules in the module that owns them.

Shrink the interface until there's one obvious way to call it, removing redundant knobs while keeping caller-owned policy and authority explicit. Keep dependencies that expose I/O visible too.
