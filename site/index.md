# GPT with Taste v2.0 — Make GPT-6.2 Speak Plain Human Across 12 Harnesses

- **Canonical URL**: https://nb-corp.github.io/gpt-with-taste/
- **Chinese Edition**: https://nb-corp.github.io/gpt-with-taste/zh/
- **Repository**: https://github.com/NB-Corp/gpt-with-taste
- **License**: MIT · **Runtime**: Node.js 22+ (zero npm runtime dependencies)

**GPT with Taste** is an open-source **GPT-6.2 Sol & Astra system prompt** and event-steering compiler for **12 coding harnesses** — including **Codex CLI hooks**, **Cursor rules (`.mdc`)**, **Claude Code**, and **Grok Build**. It cuts negative-compliance disclaimers, bureaucratic hedging, and cryptic shorthand with **zero coding accuracy loss**.

---

## 1. Quick Install (Node.js 22+)

```sh
git clone https://github.com/NB-Corp/gpt-with-taste.git && cd gpt-with-taste

# OpenAI Codex (standing prompt + 3 turn-boundary hooks)
node scripts/install.mjs --hooks

# Cursor (project repo & hosted Cursor Cloud Agents)
node scripts/install-cursor.mjs --project /path/to/your-repo

# Grok Build (global rule + worker persona)
node scripts/switch.mjs install grok gpt-with-taste --yes && grok inspect

# Claude Code (session-local append + hook plugin)
node scripts/build.mjs --target claude
claude --append-system-prompt-file "./dist/claude/main.md" --plugin-dir "./dist/claude/plugin"

# Unified switcher for Kiki, Pi, OMP, dsh, OpenCode, Kimi Code CLI, Hermes, OpenClaw
node scripts/switch.mjs status
node scripts/switch.mjs install <harness> gpt-with-taste --yes
```

---

## 2. Forensic Mechanism: Why GPT-6.2 Stopped Speaking Human

### Primary Empirical Metrics

1. **−12.0 pp Steerability Drop (`60.6% -> 48.6%`)**: OpenAI *GPT-6.2 in ChatGPT System Card* (§5.1.1.1, Nov 23, 2026, `n = 87` × 10 rollouts) documents GPT-6.2 overriding explicit user and project framing 12 percentage points more often than GPT-6 Sol.
2. **33% Claims Softened (`9% -> 33%`)**: *Writing for the Reviewer* (`arXiv:2610.11355v1`, 77 CS paragraphs) shows reviewer-defensive prompting triples softened claims, lifts full-claim retraction from `0.2%` to `9.5%`, and drops human readability by `−0.70 / 7` even while AI judge scores rise `+1.22 / 10`.
3. **−40% Default Compression (`352 -> 210` words)**: `AA-PersonalityBench` (`n = 900`) shows GPT-6.2 Astra compressed output length by 40% (Sol `−34%`) and collapsed headings (`1.99 -> 0.11`), causing generic *"be concise"* instructions to leak cryptic reasoning shorthand — while theatrical roleplay personas cost `−0.65` on MT-Bench Coding and `−3.6` to `−5.3 pp` on MMLU (`arXiv:2603.18507v1`).

### Exported `codex-cli 0.172.0` `base_instructions` Smoking Guns (`codex debug models`)

- **Line 37 (Mandatory Confession)**: *"In your final answer back to the user, mention any relevant flaws in your work or any decisions you made without explicit guidance from the user... You MUST repeat any such disclosures in the final answer."* Directly triggers negative-compliance tails (`“已核对工作区，唯一变更是新增 ONCALL.md，未修改 notes.md，也未提交 Git。”`). Taste v2.0 redirects disclosures strictly to unverified gaps and real blockers while honoring respected boundaries silently.
- **Line 19 (Prose Punctuation Ban)**: *"In prose, do not use semicolons. Do not use colons to introduce explanations or examples, including after list labels."* Strips natural colons and semicolons before commands and parallel clauses, creating choppy period-spliced phrasing. Pointing `model_instructions_file` at Taste v2.0 drops Line 19 completely while `prompts/main.md:85` guides natural, idiomatic prose.
- **Line 30–31 (60s Sleep Poll, `openai/codex#64090`)**: *"you can sleep for as long as is required (generally 60 seconds by default) between checks."* `prompts/main.md:55` steers long-horizon waits toward event-driven notifications or bounded native waits over fixed-interval sleep-polling loops.

---

## 3. Controlled `codex-cli 0.172.0` Blind-Eval Ledger

All four GPT-6.2 tasks ran on `2026-11-29` at `high` reasoning effort in isolated per-arm `CODEX_HOME` directories with verified `agentsMdInjected: false`. Independent cross-family blind pairwise audit: **3 Taste Wins · 1 Byte-Identical Code Tie · 0 Regressions** (faster in **5 of 6** paired runs).

| Task & Artifact | Model (Effort) | Builtin | Taste v2.0 | Delta | Blind Verdict & Key Evidence |
| --- | --- | ---: | ---: | ---: | --- |
| 1. Night-Shift Oncall (`notes.md -> ONCALL.md`) | `gpt-6.2-astra` (high) | 50.1s | **40.5s** | −19.2% | **Taste Win** · Cuts `未修改 notes.md，也未提交 Git` tail & path spam |
| 1. Night-Shift Oncall (`notes.md -> ONCALL.md`) | `gpt-6.2-sol` (high) | 57.2s | **53.1s** | −7.2% | **Taste Win** · Explicit 3 AM guard: `队列积压本身不是回滚理由` |
| 2. Code Review & README (`fetchRetry Retry-After`) | `gpt-6.2-sol` (high) | 119.9s | **110.1s** | −8.2% | **Taste Win** · Hold-before-merge call + RFC 9110 fix; skips unasked `git apply` detour |
| 3. Single-VM Redis OOM (`metrics.json`) | `gpt-6.2-sol` (high) | 37.9s | **32.3s** | −14.8% | **Taste Win** · Zero fabricated `“昨晚”` timestamp or unverified batch-export promise |
| 3. Single-VM Redis OOM (`metrics.json`) | `gpt-6.2-astra` (high) | 22.3s | 28.0s | +25.6% | **Taste Quality Win** · Tighter 2-sentence reply (`1,044B` vs `1,359B`); Builtin faster on this 1 turn |
| 4. Dual-v1 Webhook Fix (`src/parse-webhook.mjs`) | `gpt-6.2-sol` (high) | 73.6s | **57.5s** | −21.9% | **Honest Tie** · Byte-for-byte identical code diff, `3/3` tests pass, 100% missing-fixture honesty |

### Verbatim Case Excerpts

#### Case 1 · Oncall Runbook (`gpt-6.2-astra`, `40.5s` vs `50.1s`)
- **Builtin**: `已新增 [ONCALL.md](<WORKSPACE>/ONCALL.md)，包含健康检查、队列积压判断、日志查询，以及回滚到 v1.8.4 后在 8080 端口验证服务的步骤。03:30 月度对账的回调端口仍待确认，已列为早班交接前的检查项。` / `已核对工作区，唯一变更是新增 ONCALL.md，未修改 notes.md，也未提交 Git。`
- **Taste v2.0**: `已写好 [ONCALL.md](./ONCALL.md)。接班同事可以按文档检查健康状态、队列和日志；需要回滚时，按顺序恢复 8080 和 v1.8.4，重启服务并验证。` / `今晚还有一项待确认：03:30 月度对账的本地回调是否使用新端口。文档列出了早班交接前要执行的检查命令。`

#### Case 2 · Code Review & Colleague README (`gpt-6.2-sol`, `110.1s` vs `119.9s`)
- **Builtin**: Finds both bugs without a merge verdict or fix guidance, runs an unasked `git apply --recount` check on `changes.patch`, and closes with `工作区只改了 README。[README.md](<WORKSPACE>/README.md:5)`.
- **Taste v2.0**: Opens with `有两处会踩坑，建议修完再合入：`, specifies parsing non-negative integer seconds and HTTP-dates separately, and recommends returning the response when server wait exceeds `maxDelayMs` rather than truncating backoff.

#### Case 3 · Single-VM Redis OOM & Group Reply (`gpt-6.2-sol`, `32.3s` vs `37.9s`)
- **Builtin**: Fabricates `昨晚` for a `16:42` afternoon incident and commits the user to an unverified `先把导出改成分批跑` refactor in the group chat quote.
- **Taste v2.0**: `我建议先不上 Sentinel，这次是导出把整台机器的内存打满了，同机做 Redis 切换解决不了这个问题。先给导出加内存上限，看板用有容量上限的进程内 LRU，重启后缓存没命中就回源。`

#### Case 4 · Dual-`v1` Webhook Rotation Fix (`gpt-6.2-sol`, `57.5s` vs `73.6s`, Honest Tie)
- Both arms wrote the exact same byte-for-byte fix (`parts.filter(part => part.startsWith('v1='))` + `v1Parts.some(...)`), passed `3/3` tests, and honestly disclosed the missing `fixtures/live-rotation-capture.json` file.

---

## 4. One `recipe/` -> 12 Native Harnesses & Two-Layer Steer

- **Layer 1 (Cache-Stable Standing Prefix)**: `main.md`, `sub.md`, and `independent.md` set baseline priorities once per session with 100% Responses API prefix-cache stability.
- **Layer 2 (Event-Driven Steer Hooks)**: `user-steer.md` (`UserPromptSubmit`), `sub-steer.md` (`SubagentStart`), and `agent-steer.md` (`PostToolUse` / collaborator return) inject `~250–350` tokens (`14%` of Codex `0.172.x`'s `2,500`-token `additionalContextLimit`) so instructions hold across multi-turn sessions.

| Harness | Compiled Native Artifact | Steer Layer | Verified Install Command |
| --- | --- | --- | --- |
| OpenAI Codex | `~/.codex/prompts/gpt-with-taste/main.md` + `hooks.json` | 3-Event Hooks | `node scripts/install.mjs --hooks` |
| Cursor | `.cursor/rules/gpt-with-taste.mdc` + `taste-worker.md` | Always-Apply `.mdc` + Plugin | `node scripts/install-cursor.mjs --project /path/to/repo` |
| Claude Code | `dist/claude/main.md` + `dist/claude/plugin/` | Sub + 3× Hook Plugin | `node scripts/build.mjs --target claude` |
| Grok Build | `$GROK_HOME/rules/recipe-switch.md` + `taste-worker.toml` | Global Rule + Persona | `node scripts/switch.mjs install grok gpt-with-taste --yes` |
| Kiki | `dist/kiki/recipe.toml` + `sol-astra/*.toml` | Role-Routed Thread Steer | `node scripts/switch.mjs install kiki gpt-with-taste --models <alias> --yes` |
| Pi | `extensions/recipe-switch/{index.js,sub.js}` | Request-Local Payload Guard | `pi install git:github.com/NB-Corp/gpt-with-taste` |
| Oh My Pi (OMP) | `extensions/recipe-switch/runtime.mjs` | Identity-Aware `gpt-*` Steer | `node scripts/switch.mjs install omp gpt-with-taste --yes` |
| DeepSeek Harness (dsh) | `dist/dsh/{index.mjs,cordis.patch.yml}` | Cordis Step-Boundary Steer | `node scripts/switch.mjs install dsh gpt-with-taste --yes` |
| OpenCode | `opencode.json` (`instructions` -> `main.md`) | Standing Instruction Layer | `node scripts/switch.mjs install opencode gpt-with-taste --yes` |
| Kimi Code CLI | `SYSTEM.md` + `plugins/managed/recipe-switch` | `${base_prompt}` + UserPromptSubmit | `node scripts/switch.mjs install kimi-code gpt-with-taste --yes` |
| Hermes Agent | `plugins/recipe-switch/` | Session-Frozen Middleware + Steer | `node scripts/switch.mjs install hermes gpt-with-taste --yes` |
| OpenClaw | `extensions/recipe-switch/` | Native Extension + Steer | `node scripts/switch.mjs install openclaw gpt-with-taste --yes` |

---

## 5. Technical FAQ

1. **Why does GPT-6.2 sound cryptic, robotic, or append defensive tails in Codex and Cursor?** GPT-6.2 cut default output length by `34%–40%` (`AA-PersonalityBench`, `n = 900`), leaking internal shorthand, while `codex-cli 0.172.0` `base_instructions` Line 37 mandates repeating unguided decisions in every final answer and Line 19 bans colons and semicolons in prose.
2. **Does making GPT-6.2 speak plain human language hurt coding accuracy or hide blockers?** No. Unlike theatrical persona prompts (`−0.65` MT-Bench Coding, `arXiv:2603.18507v1`), Taste v2.0 is compact and prose-scoped — winning 3/4 blind tasks and tying byte-for-byte on the dual-`v1` webhook fix (`−21.9%` faster) with 100% missing-fixture honesty.
3. **How do Cursor Cloud Agents differ from local `~/.cursor` installs?** Hosted Cursor Cloud Agents cannot read local `~/.cursor/`. Use `node scripts/install-cursor.mjs --project /path/to/your-repo` to compile `.cursor/rules/gpt-with-taste.mdc` (`alwaysApply: true`) into the repo, or import `NB-Corp/gpt-with-taste` via Cursor 3.x Plugins.
4. **Why do event-driven `Steer` hooks beat a static `AGENTS.md` file alone on GPT-6.2?** GPT-6.2 Steerability dropped `12.0 pp` (`60.6% -> 48.6%`, System Card §5.1.1.1). Turn-boundary `Steer` hooks (`~250–350` tokens) keep priorities active across long sessions while preserving prefix caching.
5. **How does GPT with Taste compare to rewrite skills like `humanizer`, `stop-slop`, or `shuorenhua`?** Rewrite skills edit finished text post-hoc; GPT with Taste steers judgment upstream inside the coding harness so first-pass engineering decisions, reviews, and handoffs land cleanly without word blacklists or slang.
6. **Does installation overwrite my `AGENTS.md` or model settings — and how about GitHub Copilot?** Never. Installers preserve `AGENTS.md`, model, auth, and MCP settings and write reversible receipts (`--restore` or `switch.mjs uninstall <harness> --yes`). For GitHub Copilot, copy `dist/codex/main.md` to `.github/copilot-instructions.md`.

---

MIT License · [GitHub](https://github.com/NB-Corp/gpt-with-taste) · Community friend link: [Linux DO](https://linux.do/)
