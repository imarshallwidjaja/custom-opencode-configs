# Evidence and team judgment

Use these entries when the question is whether the team is reading its evidence, its users and its own preferences correctly: valuing what people build, expectations that shape results, distributions in user data, observed behaviour against the planned path, and how groups decide.

## RPDC 19 IKEA Effect

Source: https://rpdc.xiaohongshu.com/52-design-principles/ikea-effect

**RPDC's claim.** People value products they assemble themselves more highly than others do. The more effort and feeling they put into making something, the more it means to them. RPDC's example: products that let people customise themes and personal spaces, which RPDC says usually brings higher retention.

**Origin.** Michael Norton, Daniel Mochon and Dan Ariely, "The IKEA Effect: When Labor Leads to Love" (*Journal of Consumer Psychology*, 2012; author copy at https://dash.harvard.edu/bitstreams/7312037d-2473-6bd4-e053-0100007fdf3b/download).

**Evidence and limits.** Measured, with a condition. In their experiments (assembling IKEA boxes, folding origami, building Lego sets), labour raised valuation only when people completed the task. When they failed to finish, or built and then dismantled their creation, the effect disappeared. RPDC's retention claim has no source behind it.

**Worked application.** Two uses. For products: offer a meaningful setup, such as arranging their own dashboard, only when the setup serves their task, and make sure most people can finish it. For teams: designers overvalue their own work, so compare competing directions with authorship hidden.

**Fails when.** People abandon the setup partway, which brings frustration instead of attachment, or effort is used as a retention trap.

**Check.** Measure the setup completion rate. Do not read a product effect from comparing people who completed the setup with people who did not, because the more motivated people are more likely both to finish and to stay. To test the product effect, randomly assign people either an offer of the optional setup or a comparable ready-made configuration, and compare valuation or retention by assignment, including those who were offered the setup and skipped or abandoned it.

## RPDC 21 Expectation Effect

Source: https://rpdc.xiaohongshu.com/52-design-principles/expectation-effect

**RPDC's claim.** Expectations shape behaviour and perception without people noticing. Robert Rosenthal and Lenore Jacobson told teachers that randomly chosen pupils were about to develop rapidly; teachers' raised expectations were followed by better performance. This is also called the Pygmalion effect. RPDC's example: in fitness apps, other users' before-and-after photos raise viewers' expectations and help them keep training.

**Origin.** Rosenthal and Jacobson, *Pygmalion in the Classroom* (1968).

**Evidence and limits.** Contested. A review by Lee Jussim and Kent Harber, "Teacher expectations and self-fulfilling prophecies: knowns and unknowns, resolved and unresolved controversies" (*Personality and Social Psychology Review*, 2005, https://pubmed.ncbi.nlm.nih.gov/15869379/), concluded that classroom self-fulfilling prophecies do occur but are typically small, and do not accumulate much over time. The better-established design lesson is experimenter expectancy: a researcher's expectations can shape what participants do and what the researcher records.

**Worked application.** In usability tests, moderators follow a script, avoid leading questions, and do not know which variant the team prefers. Ratings of design variants are collected blind where possible. Before-and-after imagery that sets expectations the product cannot meet is a risk, not a feature.

**Fails when.** The team believes a variant is better and tests it in a way that confirms the belief, or marketing raises expectations the product disappoints.

**Check.** A gap between blind and non-blind ratings is a warning, not proof, because the two groups can differ in other ways. To test the influence, rate the same variants with randomly assigned groups that are told different expectations (or none), and compare. Report the result with its uncertainty; a small sample may show no reliable difference either way.

## RPDC 43 Normal Distribution

Source: https://rpdc.xiaohongshu.com/52-design-principles/normal-distribution

**RPDC's claim.** In a normal distribution most values sit near the mean and the rest spread symmetrically on both sides, forming a bell curve. Designers should know how their audience is distributed and may use distribution models of features and paths to set priorities. RPDC's limit: the long tail, where many small niches add up to a large total, may also deserve design attention.

**Origin.** Abraham de Moivre derived the curve as an approximation to the binomial distribution; Carl Friedrich Gauss reached it independently.

**Evidence and limits.** Tool, from statistics. Many design-relevant measures are not normal: task times, error counts and spending are usually skewed, with long right tails. Do not assume normality; check it.

**Worked application.** Report median task times with the spread, instead of the mean, because a few very slow sessions pull the mean up. For physical dimensions, design to a stated percentile range of the actual user population and say which population the data describes.

**Fails when.** A mean and standard deviation are used for skewed data, or the "average user" stands in for a population with distinct groups.

**Check.** Plot the data before summarising it. If it is skewed or has several peaks, use medians and percentiles or analyse the groups separately.

## RPDC 44 Desire Line

Source: https://rpdc.xiaohongshu.com/52-design-principles/desire-line

**RPDC's claim.** A desire line is a path worn by people or animals taking the shortest route between two points instead of the planned one. It shows that people's wishes and the planner's assumptions do not match. In digital products, observe the paths people take when they use the product undisturbed, and refine the design until the paths match. RPDC's limits: desire lines reveal real preferences, but not every preference should be accommodated, for example when aesthetics take priority or when a shortcut would be dangerous or illegal.

**Origin.** Landscape planning. RPDC cites Don Norman's *Living with Complexity* and Carl Myhill's work, which found that the traces people left while using poorly designed systems looked much like desire lines.

**Evidence and limits.** Practice, supported by behavioural data where it is collected.

**Worked application.** Analytics show that many people reach a settings page by searching for it instead of using the menu. Add a direct route where they look for it. A desire line that skips a safety step, such as bypassing a backup confirmation, stays blocked, and the design explains why.

**Fails when.** Every observed path is treated as a requirement, or the paths come from a sample that does not represent the audience.

**Check.** Compare the designed path with observed path frequencies, then ask a few people why they took the route they did.

## RPDC 50 Designed By Committee

Source: https://rpdc.xiaohongshu.com/52-design-principles/designed-by-committee

**RPDC's claim.** Design by committee is a process where a group decides together and keeps revising. The well-known quip "a camel is a horse designed by committee" is attributed to Sir Alec Issigonis, designer of the 1959 Mini, who thought the Mini succeeded because no committee shaped it. RPDC presents, as an experiment, a piece reported by the writer Dom Carter in which classic posters were ruined by many people's revisions. RPDC's limits: when time is ample and avoiding mistakes comes first, a committee can be a good choice. Individual leadership is fast but risky; a committee is slow but thorough and diverse.

**Origin.** The quip is commonly attributed to Issigonis; its exact first use is uncertain. The poster piece Carter reported is a satire by the French design agency Graphéine, which altered famous posters to show imagined client feedback (https://grapheine.com/en/magazine/client-graphic-designer/). Nobody ran a real revision exercise.

**Evidence and limits.** Practice and anecdote. The Mini is an anecdote and the posters are satire; neither is a comparison of decision processes.

**Worked application.** Collect input widely, then decide with one accountable owner against criteria written before the review. The alternative, merging every reviewer's change into the design, produces a compromise that serves no stated goal.

**Fails when.** Nobody owns the decision, or a single owner ignores input that the criteria would have supported.

**Check.** Ask the team to name the decision owner and the criteria. Trace each requested change to a criterion; changes with no criterion behind them are preferences.

## RPDC 52 Not Invented Here

Source: https://rpdc.xiaohongshu.com/52-design-principles/not-invented-here

**RPDC's claim.** People tend to reject ideas and innovations that come from outside their own group. RPDC's illustration: Timex licensed the Sinclair ZX81 for the US market and sold it successfully, then modified the hardware so that software ran poorly, and left the computer market in 1984. RPDC also notes that parallel proposals from different teams invite this bias during reviews, and that it usually works below conscious awareness.

**Origin.** RPDC credits Robert Clagett's 1967 MIT thesis on overcoming resistance to innovation from outside an organisation, in which employees used "NIH" for that attitude. Ralph Katz and Thomas Allen's 1982 study of R&D project groups is the classic empirical investigation of the syndrome.

**Evidence and limits.** Practice with some field-study support. The Timex account is RPDC's illustration and has not been checked here.

**Worked application.** When teams submit competing proposals, review them with authorship hidden and against written criteria. Adopt platform conventions and existing patterns unless evidence shows they fail for this audience.

**Fails when.** External solutions are rejected without a recorded reason, or a borrowed solution is adopted without checking that its constraints apply.

**Check.** Run a blind review. Record the reason each external solution was rejected; reasons such as "not ours" or "we can do it better" without evidence are the signal.
