---
description: Stage work in a separate durable checkout
---

Create a separate durable checkout on a new branch clearly named for this work, starting from the current `main` HEAD unless I name another base, and use it as the integration destination. Do the implementation in separate temporary worktrees, whether you work yourself or use subagents, and integrate completed, verified work into the durable checkout. Leave the checkout and branch available for me to continue working there or merge into main later; don't merge into the root checkout or main by default.
