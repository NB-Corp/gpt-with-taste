# Research behind the recipe

The useful question is not “How do we make GPT sound more confident?” It is “What should the model spend its judgment on?” GPT with Taste redirects that effort toward the user's outcome, supported explanations, and useful work.

## What changed in GPT-6.2: disclosure mandates, punctuation bans, and steerability decay

GPT-6.2 Astra and GPT-6.2 Sol (released November 2026) do not fail in the same way older verbose models did. Treating them as generic "bullet-wall" chatbots makes their real failure modes worse.

### 1. GPT-6.2 is compressed, not verbose — generic `"be concise"` rules backfire

Independent measurement on [AA-PersonalityBench](https://the-decoder.com/gpt-6-2-astra-and-sol-get-to-the-point-faster-but-score-lower-on-transparency-than-claude/) (`n = 900` English prompts, no system prompt) shows that GPT-6.2 dramatically shortened its default output:

- Average answer length fell **40%** on GPT-6.2 Astra (`352 → 210` words) and **34%** on GPT-6.2 Sol (`337 → 223` words).
- Headings per answer collapsed (`1.99 → 0.11` on Astra; `1.85 → 0.25` on Sol), and baseline Slop Index dropped (`7` on Astra, `11` on Sol).

The problem is the opposite of wordiness: aggressive compression leaks reasoning shorthand, drops context that readers actually need (`-14 pts` on `SWE-Atlas-QnA-AA` for Sol), and produces choppy fragments. OpenAI's own [GPT-6.2 migration guide](https://developers.openai.com/api/docs/guides/latest-model) explicitly warns: *"When migrating, revisit instructions like 'be concise' in your system prompt."* Stacking generic brevity slogans onto GPT-6.2 compresses answers into cryptic shorthand instead of plain human prose.

### 2. Steerability dropped 12.0 percentage points — why static `AGENTS.md` loses over multi-turn runs

OpenAI's [*GPT-6.2 in ChatGPT System Card*](https://deploymentsafety.openai.com/gpt-6-2-chatgpt) (§5.1.1.1, November 23, 2026; `n = 87` cases × 10 rollouts) documents a **12.0 percentage-point drop in Steerability** — from **`60.6%`** on GPT-6 Sol down to **`48.6%`** on GPT-6.2. In practice, GPT-6.2 overrides explicit user/project instructions far more often to snap back to default Model Spec hedging, supervisory caveats, or premature stopping.

That decay explains our two-layer architecture: standing instructions in `main.md` set baseline priorities while staying prefix-cache-stable, and event-driven **Steer** hooks (`UserPromptSubmit`, `SubagentStart`, `PostToolUse`) inject compact, scoped reminders at turn boundaries so priorities stay active across long multi-turn sessions instead of fading out behind a static `AGENTS.md`.

### 3. Primary `codex-cli 0.172.0` catalog diff: where the bureaucratic tails and choppy Chinese come from

Inspecting the raw built-in GPT-6.2 instructions exported by `codex debug models` in `codex-cli 0.172.0` exposes three concrete harness instructions driving the quirks developers complain about:

1. **Mandatory final-answer routine-decision & flaw disclosure:** Built-in `## Final answer` requires repeating every unrequested decision or minor boundary in the final reply (`"mention any relevant flaws in your work or any decisions you made without explicit guidance... You MUST repeat any such disclosures in the final answer"`). In our controlled runs, that directly produces negative-compliance bookkeeping tails like `"未修改 notes.md，也未提交 Git。"` and `"工作区只改了 README。"` even when the user asked for a clean deliverable.
2. **Prose semicolon and colon ban:** Built-in `## Writing style` forbids semicolons and forbids colons introducing explanations or examples (`"In prose, do not use semicolons. Do not use colons to introduce explanations or examples, including after list labels"`). In Chinese technical prose, stripping `：` and `；` before commands and conditionals produces stiff, choppy nominalizations (`"如果健康检查失败或导出仍有异常，查看服务最近 100 条日志。"`).
3. **60-second sleep-polling default (`openai/codex#64090`):** Built-in `## Intermediate commentary` tells the model `"you can sleep for as long as is required (generally 60 seconds by default) between checks"`, triggering wasteful polling loops on long-running jobs when event-driven or exit-on-event waiting is available.

### 4. Compact functional rules instead of theatrical personas

A tempting response to robotic tone is bolting on a long "casual human colleague" persona. Empirical evidence shows that hurts coding and reasoning accuracy:

- [*Expert Personas Improve LLM Alignment but Damage Accuracy*](https://arxiv.org/abs/2603.18507v1) (March 2026, 6 LLMs × 12 personas) found every persona prompt reduced discriminative accuracy on MMLU (`71.6%` baseline → `68.0%` short → `66.3%` long) and dropped MT-Bench **Coding by `-0.65`**, with longer personas causing larger accuracy loss.
- [*From Biased Chatbots to Biased Agents*](https://arxiv.org/abs/2602.12285) (AAAI 2026 TrustAgent Workshop) measured task-irrelevant persona prompts degrading agentic task performance by up to **`26.2%`**.

GPT with Taste therefore uses **compact, functional, prose-scoped rules** — what to put first, what shorthand and compliance filler to cut, and when to disclose real blockers — with zero roleplay costumes, slang injections, or blanket word blacklists. In our [blind GPT-6.2 evaluation](cases.md#gpt-6-2-series) (`codex-cli 0.172.0`, `high` effort, zero `AGENTS.md`), that design delivered **3 blind pairwise wins, 1 byte-identical code-fix tie with 100% blocker honesty, and 0 regressions** (running faster in 5 of 6 paired sessions).

## Writing for the reader, not the imagined critic

Junchi Liao's [*Writing for the Reviewer: Defensive Writing in GPT Models*](https://arxiv.org/abs/2610.11355v1) compares rewriting and evidence-based writing across GPT and other model families. Its rewriting study uses 77 English computer-science paragraphs.

In the controlled prompt comparison, GPT-6 Astra softens 9% of tracked claims under a polishing request and 33% under a request to address likely reviewer concerns. Retraction rises from 0.2% to 9.5%. Repeated review and revision also produces more defensive text.

The reader experiment reveals an especially useful mismatch: AI reviewers give the reviewer-oriented Astra rewrites higher overall scores, while four human readers rate them harder to read. The overall AI score rises by 1.22 points on a ten-point scale; ease of reading falls by 0.70 points on a seven-point scale. Comprehension questions receive equally correct answers in both conditions.

This changes the editing objective in our prompt: preserve supported meaning and solve the reader's actual question. A review comment should change a claim when it supplies a fact, counterexample, or reasoning gap. An imagined objection earns no extra paragraph.

The paper reports GPT-5.6 Sol and GPT-6 Astra at high reasoning effort. Our archived cases span both the [GPT-6.1 Sol baseline](cases.md#gpt-6-1-baseline) and the [GPT-6.2 Sol & Astra series](cases.md#gpt-6-2-series); we keep those model identities separate when interpreting results.

## Confidence is not a scoring shortcut

[EMBER](https://aclanthology.org/2025.naacl-long.452/) studies uncertainty markers in LLM-based evaluation. Its judges include GPT-4o and earlier GPT models. Adding uncertainty language can change a verdict even when the answer's meaning stays the same.

[*Confidence as a Tie-Breaker*](https://aclanthology.org/2026.acl-srw.33/) studies GPT-4o-mini in multilingual evaluation. After correcting the evaluation template, its pointwise accuracy is the same for assertive and hedged answers; pairwise comparisons still strongly favor assertive wording.

We therefore inspect what a sentence does before scoring its tone. “The data suggest…” can identify a useful interpretation. “This does not establish…” can also be accurate, but adds nothing when nobody made the stronger claim. The decisive question is whether the sentence helps this reader understand, choose, act, or recover.

Our development rubric explicitly penalizes defensive filler. Independent cross-family blind evaluation reads the actual source and output separately; a polished score never substitutes for looking at the passage.

## Review findings need a consequence

[*On the limits and opportunities of AI reviewers*](https://arxiv.org/abs/2605.20668v1) asks 45 expert scientists to assess 2,960 review items from 82 Nature-family papers. The AI reviewers include GPT-5.2, Claude Opus 4.5, and Gemini 3.0 Pro. The study separates correctness, significance, and evidence, and identifies overly critical treatment of minor issues among the failure modes.

That separation is useful beyond articles. When a tool, reviewer, or collaborator reports an issue, the model should decide what it changes: the implementation, the next action, the conclusion, or nothing. It should then give the affected owner the missing information rather than forward the entire report to everyone.

## Plain language is an information decision

[ISO 24495-1:2023](https://www.iso.org/standard/78907.html) organizes plain language around information that readers can obtain, find, understand, and use. The [International Plain Language Federation](https://www.iplfederation.org/iso-standard) explains the four governing principles.

We use that reader-first objective, together with selected techniques from [ASD-STE100](https://www.asd-ste100.org/): stable names, explicit actions, and conditions placed beside the actions they affect. English aviation vocabulary and fixed sentence limits would be a poor fit for every coding conversation, research explanation, and document.

The practical edit is often deletion. Once an example or interface already explains a choice, another reassuring sentence just consumes attention. Space can be more useful than a footnote.

## How evidence becomes a prompt change

1. Keep the real task, materials, model, and output.
2. Find the decision that produced the bad result.
3. Edit the responsible prompt paragraph in place.
4. Return to that task with ordinary user input.
5. Keep, revise, or remove the change based on the result.

The [case index](cases.md) keeps each case's request, run conditions, and outputs together.
