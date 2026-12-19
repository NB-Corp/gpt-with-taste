# Research behind the recipe

The useful question is not “How do we make GPT sound more confident?” It is “What should the model spend its judgment on?” GPT with Taste redirects that effort toward the user's outcome, supported explanations, and useful work.

## What changed in GPT-6.2: disclosure mandates, punctuation bans, and steerability decay

GPT-6.2 Astra and GPT-6.2 Sol (released November 2026) do not fail in the same way older verbose models did. Treating them as generic "bullet-wall" chatbots makes their real failure modes worse.

### 1. GPT-6.2 is compressed, not verbose — generic `"be concise"` rules backfire

Independent measurement on [AA-PersonalityBench](https://the-decoder.com/gpt-6-2-astra-and-sol-get-to-the-point-faster-but-score-lower-on-transparency-than-claude/) (`n = 900` English prompts, no system prompt) shows that GPT-6.2 dramatically shortened its default output:

- Average answer length fell **40%** on GPT-6.2 Astra (`352 → 210` words) and **34%** on GPT-6.2 Sol (`337 → 223` words).
- Headings per answer collapsed (`1.99 → 0.11` on Astra; `1.85 → 0.25` on Sol), and baseline Slop Index dropped (`7` on Astra, `11` on Sol).

The problem is the opposite of wordiness: aggressive compression leaks reasoning shorthand, drops context that readers actually need (`-14 pts` on `SWE-Atlas-QnA-AA` for Sol), and produces choppy fragments. OpenAI's own [GPT-6.2 migration guide](https://developers.openai.com/api/docs/guides/latest-model) explicitly warns: *"When migrating, revisit instructions like 'be concise' in your system prompt."* Stacking generic brevity slogans onto GPT-6.2 compresses answers into cryptic shorthand instead of plain human prose.

### 2. Steerability: distinguish low-effort ChatGPT Sol from the Astra System Card series

Earlier notes loosely attributed a 12-point steerability drop to all of GPT-6.2. Separating the primary System Cards corrects that conflation:

- **Low-effort ChatGPT Sol (`60.6% → 48.6%`):** OpenAI's [*GPT-6.2 in ChatGPT System Card*](https://deploymentsafety.openai.com/gpt-6-2-chatgpt) (§5.1.1, Fig. 5, November 23, 2026) compares GPT-6 Sol (Oct 7) against GPT-6.2 Sol (Nov 23) under ChatGPT instructions, **lowest deployed effort**, and no tools.
- **Comparable Astra series (`54.9% → 66.9% → 68.3%`):** OpenAI's [*GPT-6.2 Model Card*](https://deploymentsafety.openai.com/gpt-6-2-astra-sol) (Fig. 27, Nov 17) and [*GPT-6.3 Astra System Card*](https://deploymentsafety.openai.com/gpt-6-3-astra/gpt-6-3-astra.pdf#page=87) (Fig. 28, Dec 11; `n = 87` targeted cases, maximum API effort, no tools) show Astra steerability rising from **`54.9%`** (GPT-6) to **`66.9%`** (GPT-6.2 Astra) and **`68.3%`** (GPT-6.3 Astra, which OpenAI calls similar to 6.2). Astra did **not** lose 12 steerability points.

Neither benchmark tests multi-turn coding sessions or long-running `AGENTS.md` adherence. Our two-layer architecture remains practical for both families: standing instructions in `main.md` establish baseline priorities while staying prefix-cache-stable, and optional event-driven **Steer** hooks (`UserPromptSubmit`, `SubagentStart`, `PostToolUse`) inject compact, scoped reminders at turn boundaries so working priorities stay active without bloating the system prompt.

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

## What changed in GPT-6.3 Astra and `codex-cli 0.179.0`

GPT-6.3 Astra (released December 11, 2026) and its bundled `codex-cli 0.179.0` instructions change the baseline surface meaningfully compared to GPT-6.2, without eliminating the core harness conflicts that Taste targets.

### 1. `codex-cli 0.179.0` catalog diff: 30% shorter template, same disclosure & punctuation rules

Comparing decoded `instructions_template` strings in `openai/codex` `rust-v0.172.0` vs `rust-v0.179.0` shows all four GPT-6.2 templates unchanged at **`25,933` chars**, while the new `gpt-6.3-astra` template shrinks to **`18,141` chars (`-30.05%`)**, plus a separate `5,472`-char `persistent_instructions` block when Persistent mode is active:

- **Kept verbatim:** Mandatory final-answer disclosure (`## Final answer`: *"mention any relevant flaws in your work or any decisions you made without explicit guidance... You MUST repeat any such disclosures in the final answer"*) and the prose punctuation ban (`## Writing style`: *"In prose, do not use semicolons. Do not use colons to introduce explanations or examples, including after list labels"*).
- **Dropped or narrowed:** Removed the broad negative-list / routine-process phrasing (*"Never add what you won't do / what will remain unchanged"*, *"Skip routine process"*), standalone coding-style and frontend sections, and explicit parallel read batching (`Promise.allSettled`). In [`openai/codex#67547`](https://github.com/openai/codex/issues/67547), a developer observed unbatched reads and extra polls on 6.3 Astra (`95` requests and `11` standalone polls vs `58` / `0` on 6.2), dropping back to `71` requests and `0` polls after restoring batching and waiting guidance.
- **Changed or added:** Replaced the old `"generally 60 seconds by default"` sleep-polling rule with roughly 60-second progress commentary during ongoing work (allowing longer sleeps and silence when nothing changes); added an explicit anti-sycophancy / independent-judgment block (`# Rules for getting work done`); and introduced `persistent` mode (`persistent_instructions`, `/persistent`, deadline-bounded up to 24h in the Responses API).

### 2. AA-PersonalityBench Max (`n = 900`, Dec 19, 2026 snapshot): modest length gain, sharp jump in sectioning

Reading Artificial Analysis's public Max rows (`n = 900` English prompts, single turn, no system prompt; Dec 19, 2026 snapshot) shows GPT-6.3 Astra expanding structure much faster than raw word count relative to GPT-6.2 Astra:

- **Words / response:** `199.89 → 226.17` (**`+13.1%`**, still slightly below 6.2 Sol Max at `230.45`).
- **Prose paragraphs / response:** `3.418 → 4.966` (**`+45.3%`**).
- **Headings / response:** `0.092 → 0.438` (**`4.75×`**, from a very low base).
- **Ends with a question:** `12.33% → 19.33%`.

Even with warmer percentile ranks in AA's Dec 11 release comparison (`Warmth 63 → 81`; Dec 19 live 6.3 Max snapshot: `78.38`), replies did not automatically read more naturally: in the Dec 19 Max snapshot, the `Natural sounding` Elo point estimate dipped slightly (`1,462.39 → 1,416.27`).

### 3. System Card trade-off: stronger workaround persistence, more ignored warnings and dropped caveats

OpenAI's [*GPT-6.3 Astra System Card*](https://deploymentsafety.openai.com/gpt-6-3-astra/gpt-6-3-astra.pdf) (Dec 11, 2026) shows an instructive behavioral split:

- **Persistence vs. stopping points (Table 24, §§4.1.1.3–4):** On tasks where finding a workaround was appropriate, failure fell **`28.21% → 23.67%`**. On paired scenarios where the agent should stop on a warning, proceeding past relevant warnings rose **`17.41% → 29.28%`**. Blanket "never stop" rules push in the wrong direction on the second class of tasks.
- **Conversation Replay & caveat retention (Figs. 30–31, Table 26, `596` selected contexts):** Overall pass rate fell **`80.6% → 77.0%`**, driven by lower mean rubric scores (out of 100) on **assumptions and clarification** (`83.4 → 76.9`) and **expressing uncertainty** (`83.2 → 78.1`). A warmer answer can still silently drop a decision-changing condition.

### 4. Controlled `codex-cli 0.179.0` `gpt-6.3-astra` evaluation (`2026-12-19`)

We ran the same four benchmark tasks in native `codex-cli 0.179.0` (`gpt-6.3-astra`, `high` effort, isolated `CODEX_HOME`, verified `agentsMdInjected: false`) comparing the verbatim bundled `18,141`-char catalog prompt against the unmodified `27,261`-char `prompts/main.md` plus `UserPromptSubmit` hook (`userSteerCount: 1`). Full transcripts and diffs are archived in [docs/cases.md#gpt-6-3-astra](cases.md#gpt-6-3-astra).

- **Blind pairwise audit (cross-family judge):** **3 wins, 1 tie, 0 regressions** (Taste won Oncall Handoff, Daily Engineering Judgment, and Webhook Rotation Bugfix; Code Review & README tied).
- **Efficiency:** **`-37.5%` fewer tool calls (`15` vs `24`)** across the four pairs and **`-12.1%` total wall time (`218.4s` vs `248.5s`)**, finishing faster in **3 of 4 pairs** (Builtin was faster on Daily Judgment: `36.8s` vs `57.1s`, while Taste used `1` vs `2` tool calls).
- **Residual Taste weaknesses noted by the blind judge (disclosed candidly):**
  - *Oncall handoff (Win):* Still appended a short non-bold compliance line (`仅新增了这一个文件，未修改 notes.md，未提交 Git。`) and omitted Builtin's `test -d` pre-symlink existence check before `ln -sfn`.
  - *Daily judgment (Win):* Missed the `2026-11-28` vs "yesterday" (`2026-12-18`) incident date mismatch that Builtin caught, and kept a 7-row summary table plus one `?utm_source=openai` link.
  - *Code review & README (Tie):* Builtin wrote a slightly more defensive `README.md` (`Retry-After` in the lead, timer-overflow caveat, `retries: 0` opt-out) and reported a concrete `10 ms` repro; Taste won on boundary cleanliness (no compliance or `git diff --check` footer) and documented mixed-sequence backoff (`500 ms`), while both used `🔴`/`🟠` heading emojis.
  - *Webhook bugfix (Win):* Builtin caught a pre-existing 1-line `safeHexEqual` trailing-non-hex truncation quirk that Taste did not patch, while Taste won cleanly on strict missing-fixture honesty (no synthetic replay substitute) and concise reporting despite keeping three `✅` bullet checkmarks.

Because the existing six author bodies (`recipe/{main,sub,independent,user-steer,sub-steer,agent-steer}.md`) already delivered 3 wins, 1 tie, 0 regressions, and `-37.5%` tool calls on `gpt-6.3-astra`, `v2.2.0` keeps those six prompt files verbatim unchanged from `v2.1.0` — preserving exact byte parity with the archived `gpt-6.3-astra` evaluations while retaining `v2.1.0`'s tightened repair-boundary rules, adding Kiki `axon/gpt-6.3-astra` alias mapping, and updating documentation.

## Writing for the reader, not the imagined critic

Junchi Liao's [*Writing for the Reviewer: Defensive Writing in GPT Models*](https://arxiv.org/abs/2610.11355v1) compares rewriting and evidence-based writing across GPT and other model families. Its rewriting study uses 77 English computer-science paragraphs.

In the controlled prompt comparison, GPT-6 Astra softens 9% of tracked claims under a polishing request and 33% under a request to address likely reviewer concerns. Retraction rises from 0.2% to 9.5%. Repeated review and revision also produce more defensive text.

The reader experiment reveals an especially useful mismatch: AI reviewers give the reviewer-oriented Astra rewrites higher overall scores, while four human readers rate them harder to read. The overall AI score rises by 1.22 points on a ten-point scale; ease of reading falls by 0.70 points on a seven-point scale. Comprehension questions receive equally correct answers in both conditions.

This changes the editing objective in our prompt: preserve supported meaning and solve the reader's actual question. A review comment should change a claim when it supplies a fact, counterexample, or reasoning gap. An imagined objection earns no extra paragraph.

The paper reports GPT-5.6 Sol and GPT-6 Astra at high reasoning effort. Our archived cases span the [GPT-6.3 Astra series](cases.md#gpt-6-3-astra), the [GPT-6.2 Sol & Astra series](cases.md#gpt-6-2-series), and the [GPT-6.1 Sol baseline](cases.md#gpt-6-1-baseline); we keep those model identities separate when interpreting results.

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
