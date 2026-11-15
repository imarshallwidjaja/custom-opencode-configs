# Source index

Access dates: 2026-08-19. Links are provided for traceability; the skill paraphrases rather than reproduces source text.

## Adapted design guidance

- The product direction (character, product world, focal moments, recurring signature), the craft diagnostics in `pattern-catalog.md` sections 13 to 18, and the conditional refinement lenses in `SKILL.md` adapt [unslop by Damir Sokolovsky (@heydamir)](https://github.com/heydamir/unslop/tree/4652254daff586ff4739849395a127b56f7f8cc7/skills/unslop), licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/), as carried in Agent Hive's `stop-design-slop` at commit `e3ac0056ffd231cbbd2e3bef8b4434dd4ac1bf54`. Changes: evidence and task fit govern direction, each craft issue sits beside its valid exception, and the upstream layers become conditional lenses under the hierarchy-first method. Not imported: a compulsory pass order, checklist, or render cap; fixed aesthetic bans; a neutral-and-one-accent mandate; mandatory imagery; and upstream scripts and image-service setup. `../LICENSE.heydamir` holds the license and warranty disclaimer; this notice applies to those adapted portions only, and no endorsement is implied. These are design guidance, not claims established by the research listed below.
- `scripts/contrast_check.py` and the honesty-and-function checks in `review-rubric.md` adapt [anti-slop by Miqdad Badjuber](https://github.com/miqdadbadjuber/anti-slop), MIT. `../LICENSE.antislop` is the upstream notice as carried in Agent Hive; its header names `references/diagnostics.md`, and in this copy those checks live in `review-rubric.md`.

## Agent Skills format

1. Agent Skills. **Specification**. Defines the required `SKILL.md` file, YAML frontmatter (`name`, `description`), and optional `scripts/`, `references/`, and `assets/` directories. https://agentskills.io/specification
2. Agent Skills. **Best practices for skill creators**. Recommends keeping `SKILL.md` focused and moving detailed material into supporting files. https://agentskills.io/skill-creation/best-practices
3. Agent Skills. **Quickstart**. Notes portability across compatible agents including Claude Code, OpenAI Codex, and GitHub Copilot/VS Code. https://agentskills.io/skill-creation/quickstart

## HCI, perception, aesthetics

4. Rosenholtz, R., Li, Y., & Nakano, L. (2007). **Measuring visual clutter**. *Journal of Vision, 7*(2):17, 1–22. DOI: 10.1167/7.2.17. https://doi.org/10.1167/7.2.17
5. Tuch, A. N., Bargas-Avila, J. A., Opwis, K., & Wilhelm, F. H. (2009). **Visual complexity of websites: Effects on users' experience, physiology, performance, and memory**. *International Journal of Human-Computer Studies*. https://www.sciencedirect.com/science/article/pii/S107158190900055X
6. Tuch, A. N., Presslaber, E. E., Stöcklin, M., Opwis, K., & Bargas-Avila, J. A. (2012). **The role of visual complexity and prototypicality regarding first impression of websites**. *International Journal of Human-Computer Studies, 70*(11), 794–811. DOI: 10.1016/j.ijhcs.2012.06.003. https://doi.org/10.1016/j.ijhcs.2012.06.003
7. Lindgaard, G., Fernandes, G., Dudek, C., & Brown, J. (2006). **Attention web designers: You have 50 milliseconds to make a good first impression!** *Behaviour & Information Technology, 25*(2), 115–126. DOI: 10.1080/01449290500330448. https://doi.org/10.1080/01449290500330448
8. Lavie, T., & Tractinsky, N. (2004). **Assessing dimensions of perceived visual aesthetics of web sites**. *International Journal of Human-Computer Studies, 60*(3), 269–298. DOI: 10.1016/j.ijhcs.2003.09.002. https://doi.org/10.1016/j.ijhcs.2003.09.002
9. Moshagen, M., & Thielsch, M. T. (2010). **Facets of visual aesthetics**. *International Journal of Human-Computer Studies, 68*(10), 689–709. DOI: 10.1016/j.ijhcs.2010.05.006. https://doi.org/10.1016/j.ijhcs.2010.05.006
10. Tuch, A. N., Roth, S. P., Hornbæk, K., Opwis, K., & Bargas-Avila, J. A. (2012). **Is beautiful really usable? Toward understanding the relation between usability, aesthetics, and affect in HCI**. *Computers in Human Behavior*. https://www.sciencedirect.com/science/article/pii/S0747563212000908

## Gestalt, hierarchy, scanning (industry research synthesis)

11. Nielsen Norman Group. **5 Principles of Visual Design in UX**. Covers scale, visual hierarchy, balance, contrast, and Gestalt. https://www.nngroup.com/articles/principles-visual-design/
12. Nielsen Norman Group. **Proximity Principle in Visual Design**. https://www.nngroup.com/articles/gestalt-proximity/
13. Nielsen Norman Group. **The Principle of Common Region: Containers Create Groupings**. https://www.nngroup.com/articles/common-region/
14. Nielsen Norman Group. **The Layer-Cake Pattern of Scanning Content on the Web**. https://www.nngroup.com/articles/layer-cake-pattern-scanning/
15. Nielsen Norman Group. **How Chunking Helps Content Processing**. https://www.nngroup.com/articles/chunking/

## Design-system guidance

16. Apple Human Interface Guidelines. **Layout**. Visual hierarchy, reading order, alignment, grouping, progressive disclosure. https://developer.apple.com/design/human-interface-guidelines/layout
17. Apple Human Interface Guidelines. **Typography**. Hierarchy through size/weight/color; limiting typeface variety; adaptable text. https://developer.apple.com/design/human-interface-guidelines/typography
18. Apple Human Interface Guidelines. **Design principles**. Emphasizes simplicity as focus/usefulness rather than minimalism and asks for deliberate craft. https://developer.apple.com/design/human-interface-guidelines/design-principles
19. Apple Human Interface Guidelines. **Materials**. Describes translucent material as a functional layer between controls/navigation and content. https://developer.apple.com/design/human-interface-guidelines/materials
20. IBM Carbon Design System. **Spacing**. Tokenized spacing/whitespace guidance. https://carbondesignsystem.com/elements/spacing/overview/
21. IBM Carbon Design System. **Data table usage**. Recommends substantial width for dense data tables. https://carbondesignsystem.com/components/data-table/usage/
22. Material Design. **Data tables**. Data tables as flat/rectangular information surfaces rather than inherently elevated cards. https://m2.material.io/design/components/data-tables.html
23. GOV.UK Design System. **Spacing**. Structured responsive/static spacing scales. https://design-system.service.gov.uk/styles/spacing/
24. GOV.UK Design System. **Layout**. Layout guidance based on content and service structure. https://design-system.service.gov.uk/styles/layout/

## Accessibility

25. W3C. **Web Content Accessibility Guidelines (WCAG) 2.2**. https://www.w3.org/TR/WCAG22/
26. W3C. **Understanding SC 1.4.3 Contrast (Minimum)**. https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
27. W3C. **Understanding SC 1.4.11 Non-text Contrast**. https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
28. W3C. **Understanding SC 2.4.13 Focus Appearance**. https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html
29. W3C. **Understanding SC 2.5.8 Target Size (Minimum)**. https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum
30. W3C. **Understanding SC 2.4.3 Focus Order**. https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html

## Generative AI, fixation, homogenization (emerging evidence)

31. Chen, L., Song, Y., Zheng, C., Jing, Q., Hansen, P., & Sun, L. (2025). **Understanding Design Fixation in Generative AI**. arXiv:2502.05870. https://arxiv.org/abs/2502.05870
32. Wadinambiarachchi, S., Kelly, R. M., Pareek, S., Zhou, Q., & Velloso, E. (2024). **The Effects of Generative AI on Design Fixation and Divergent Thinking**. *CHI '24*. DOI: 10.1145/3613904.3642919. https://doi.org/10.1145/3613904.3642919
33. **Interrogating Design Homogenization in Web Vibe Coding** (2026 preprint). arXiv:2603.13036. https://arxiv.org/abs/2603.13036
34. de Rooij, A. et al. (2026). **Generative AI Makes Creative Output More Homogeneous**. Repository copy: https://repository.tilburguniversity.edu/server/api/core/bitstreams/2c0d6ecf-23ca-4efc-a35e-98a143f7c07c/content
35. Liu, Y., Sra, M., & Xiao, C. (2026). **AlignUI: A Method for Designing LLM-Generated UIs Aligned with User Preferences**. arXiv:2601.17614. https://arxiv.org/abs/2601.17614

## Notes on interpretation

- Sources 4–10 support general claims about clutter, visual complexity, prototypicality, first impressions, and multidimensional aesthetics. They do **not** directly say "never use cards" or "gradients are bad".
- Sources 11–24 support the skill's translation of the rules into hierarchy/grouping/layout/component-system practice.
- Sources 25–30 are constraints: distinctiveness must not compromise accessibility.
- Sources 31–35 support the motivating concern that AI-assisted creative/design outputs can fixate or converge. This is an emerging research area, so the skill treats "anti-slop" tests as heuristics rather than scientific laws.
