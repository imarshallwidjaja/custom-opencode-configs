---
description: Recover safely from interrupted workers or processes
---

Assume earlier workers or host processes may have died or been interrupted. Before resuming or retrying, inspect live runtime status, surviving worktrees, and recorded evidence to confirm what finished and what stopped mid-flight, and confirm that no overlapping writer or process is still active. Preserve valid partial work. When resuming is authorized, resume cleanly with fresh workers; otherwise, report the verified state and the recommended next step.
