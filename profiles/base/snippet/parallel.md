---
description: Structure the work for safe parallelism
---

Structure and schedule the work to maximize safe parallelism. Decompose it into independent tasks or lanes with disjoint file ownership and explicit dependencies, so parallel work runs without write conflicts or collisions on shared resources. Sequence only work with overlapping writes, incompatible shared-resource use, or unfinished prerequisites.
