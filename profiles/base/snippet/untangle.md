---
description: Diagnose coupling through reasons for code to change together
---

Should these pieces change together? Look for hidden links that make related changes easy to miss, needless links between things that change for different reasons, and surplus that has no independent responsibility.

Look for the one fix behind several problems instead of fixing special cases one by one. Some special cases still carry necessary domain, compatibility, or recovery behavior.
