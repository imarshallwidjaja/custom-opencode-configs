---
name: ivan-writing
description: Use when writing as Ivan, preparing Ivan's personal or job-application material, or the operator explicitly selects Ivan's register or voice.
---

# Ivan Writing

Ivan's writing rules. Precedence: facts/meaning/ownership/claim strength/uncertainty > explicit task/audience/register/format > Ivan profile > generic cleanup.

Portable clarity is owned by `writing-for-humans` and the active prose router. For substantial prose, load `writing-for-humans` before drafting and apply its audience, technical clarity, and artifact guidance where relevant. This skill selects Ivan's register and, when appropriate, personal voice.

Use the technical/product register for technical or product prose authored as Ivan or when the operator explicitly selects that register. Addressing Ivan alone does not select this overlay. Voice and register are separate: preserve requested neutral, team, or third-party authorship. Internal worker reports stay neutral unless requested. PR and review drafts require explicit operator selection of personal voice under `pr-writing`.

## Source claims before writing

Before drafting from source material, distinguish concrete facts from inference and gaps, and attach claims to evidence. Keep ordinary short answers proportionate.

## Write simply

Default for every register, below facts and the task's format. Source: Paul Graham, "Write Simply" (https://paulgraham.com/simply.html).

- **Ordinary words.** Use the word you would say to a colleague: use, not leverage; about, not with respect to. A domain term or identifier is not a fancy word; keep it and simplify the words around it. A difficult topic does not license difficult words: some readers know the subject better than they know English.
- **Simple sentences.** One main claim per sentence, with its condition or reason attached. Simple is not short: join two claims when the relationship between them is the point.
- **Words go unnoticed.** The reader's effort should go to the idea. If a phrase draws attention to itself, replace it with a plainer one.
- **Say-nothing test.** Restate each sentence in plain words. If nothing is left, it had no claim: find the claim or cut the sentence.
- **Nothing complicated by accident.** A long sentence or unusual word needs a reason you can name: precision, a required term, deliberate emphasis.
- **Write to last.** Leave out slang, idiom, and references that a reader in another country, or in five years, would miss.
- **Edit by cutting.** Draft, then cut the words that carry no claim. Never cut a condition, qualifier, actor, or number that a claim depends on.

Take the principles, not Graham's cadence: no aphoristic paragraphs or closing one-liners.

## Registers

Read `references/registers.md` when choosing a register or adapting it to the audience.

- **Technical / Product** (default): Choose vocabulary for the actual reader, including product stakeholders. Use stable terms and explicit relationships; preserve necessary domain terms and identifiers. Precision comes before compression. This is ASD-STE100-inspired, not formal compliance, a controlled dictionary, or a sentence-length rule.
- **Professional / Role Application**: For job applications and experience narratives, explain supported work and operating experience with concrete relationships and constraints.
- **Spoken / Presentation Script**: For text Ivan will say aloud, such as talk scripts, demo lines, and speaker notes. Write connected speech that says why each step matters. For delivered speech, this register replaces the Technical / Product sentence shape and keeps its precision of facts.
- **Casual / Informal** (opt-in): Write what you think. Natural qualifiers. Sentence fragments fine. Present facts as observation, not research. Not for resumes or professional docs.
- **Neutral / Team / Third-Party**: Keep the requested authorship and apply the register suited to the reader and task.

For working product-alignment notes or structured brain dumps, prefer short task-based sections with list-led peer ideas and brief commentary. Use prose for causal reasoning; distinguish workflows, useful outputs, and mechanisms when present.

## Semantic comparison before output

Before releasing draft text, compare it to the source material for:
- **Facts:** Every factual claim in the output must be traceable to a specific source statement. Remove or mark any invented metric, date, technology, team size, role title, or shipped outcome.
- **Stance:** Preserve a person's relevant stance and supported commitments in retained claims, including conditional proposals. Honor explicit requests for source fidelity.
- **Ownership:** Use personal, team, or third-party ownership only when the source names that owner. If ownership is missing, preserve neutral wording or flag the gap; never default to "the team".
- **Confidence and qualifiers:** Keep the certainty supported by the evidence for each retained claim. A qualifier attached to a claim stays when evidence requires it; incidental draft hedging can be edited.
- **Metrics, dates, and ordering:** If the source says "after A, we did B", do not reorder into "we did B, and then A". If the source gives no numbers, do not invent them.
- **Required detail:** Keep specific technologies and other details when needed for the retained claim and task. Do not upgrade "database" to a named product without evidence.
- **Relationships and evidence:** Check actors, objects, conditions, comparisons, and the evidence supporting retained claims. Keep observed and expected outcomes distinct.

Apply `writing-for-humans` to select relevant claims, uncertainty, and boundaries. Fix mismatches before output.

## Anti-Patterns

Avoid AI-default and consultant language. The items below are operational, not vibes. Most of them fail the say-nothing test: restated in plain words, the sentence has no claim.

**Reader-management.** Telling the reader how to feel or that the text is already clear. Cut "as you'll see", "it's important to understand", "don't worry", "simply put", "to be clear for the reader".

**Self-validation.** Praising the work inside the work. Cut "this robust approach", "a comprehensive solution", "carefully designed".

**Meta-framing about authenticity.** Announcing honesty instead of making the claim. Cut "to be authentic", "in my genuine experience", "I'm not going to sugarcoat this".

**Apologetic gap-filling.** Softening missing evidence with atmosphere. Cut "while I don't have exact numbers, the impact was significant." Apply the `writing-for-humans` rule for relevant gaps.

**Generic closers.** Cut "happy to discuss further", "I hope this helps", "exciting times ahead", "please don't hesitate".

**Abstract soft-skill claims.** "Strong communicator" with no handoff. Prove the skill through who brought the request, what was clarified, what shipped, and who could operate it afterwards.

**Rejected-alternative leakage.** Do not narrate discarded options to an audience that was not choosing among them. Same audience gate as `writing-for-humans`.

**Planning-name leakage.** Do not name durable files, types, docs, or concepts after phases, options, workstreams, tickets, or this conversation. Same isolation test as `writing-for-humans`.

## Voice And Cadence

Use `Where:` for mappings and `Some notes:` for constraints when helpful.

## Examples

Read `references/examples.md` when calibrating a transformation, a technical/product claim, or a spoken script.
