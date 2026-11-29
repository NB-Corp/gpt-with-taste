<p align="right">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/hero-banner-light.svg">
  <img alt="GPT with Taste — Better judgment. Better taste. Less ceremony." src="assets/hero-banner-light.svg" width="100%">
</picture>

<h1 align="center">GPT with Taste — Make GPT-6.2 speak plain human language across Codex, Cursor, Claude Code, Grok Build, and Kiki</h1>

<p align="center">
  One behavioral recipe and event-steering layer for 12 coding harnesses: make ordinary decisions, drop defensive compliance tails, keep real coding accuracy, and deliver readable engineering work.<br>
  Calibrated for <strong>GPT-6.2 Sol</strong> and <strong>GPT-6.2 Astra</strong> (and earlier GPT reasoning models). Replies follow the language you write in.
</p>

<p align="center">
  <a href="https://nb-corp.github.io/gpt-with-taste/">Interactive Showcase</a> ·
  <a href="#harnesses">Harnesses (12)</a> ·
  <a href="#install">Quick Start</a> ·
  <a href="#before-after">GPT-6.2 Before vs. After</a> ·
  <a href="#what-changes">What Changes</a> ·
  <a href="#how-it-works">How It Works</a> ·
  <a href="#research">Research</a> ·
  <a href="#faq">FAQ</a>
</p>

---

<a id="harnesses"></a>

## Harnesses

GPT with Taste compiles from a single English source in `recipe/` into native rules, subagents, and event reminders across **12 coding harnesses**:

| Harness | Integration | Setup Guide / Command |
| --- | --- | --- |
| **OpenAI Codex** | Native `model_instructions_file` & 3-event hooks plugin | [docs/install.md](docs/install.md) (`node scripts/install.mjs --hooks`) |
| **Cursor** | `.mdc` always-apply rule, `taste-worker` subagent & Cursor 3.x plugin | [docs/harnesses/cursor.md](docs/harnesses/cursor.md) (`NB-Corp/gpt-with-taste` or `install-cursor.mjs`) |
| **Claude Code** | Main instructions append & native plugin (Sub + 3 Steer) | [docs/harnesses/claude.md](docs/harnesses/claude.md) |
| **Grok Build** | Native `$GROK_HOME/rules/*.md` & subagent persona (`~/.grok/personas/`) | [docs/harnesses/grok.md](docs/harnesses/grok.md) (`node scripts/switch.mjs install grok gpt-with-taste --yes`) |
| **Kiki** | Native Recipe (general bundle & Sol/Astra compatibility) | [docs/harnesses/kiki.md](docs/harnesses/kiki.md) |
| **Pi** | Request-local extension with payload guard | [docs/harnesses/pi.md](docs/harnesses/pi.md) |
| **Oh My Pi (OMP)** | Native identity-aware extension | [docs/harnesses/omp.md](docs/harnesses/omp.md) |
| **DeepSeek Harness (dsh)** | Native Cordis plugin with request-local steer | [docs/harnesses/dsh.md](docs/harnesses/dsh.md) |
| **OpenCode** | Managed instruction entry in `opencode.json` | `node scripts/switch.mjs install opencode gpt-with-taste --yes` |
| **Kimi Code CLI** | Managed `SYSTEM.md` & `kimi.plugin.json` steer plugin | `node scripts/switch.mjs install kimi-code gpt-with-taste --yes` |
| **Hermes Agent** | Native plugin middleware & steering (`plugins/recipe-switch/`) | `node scripts/switch.mjs install hermes gpt-with-taste --yes` |
| **OpenClaw** | Native extension (`extensions/recipe-switch/`) | `node scripts/switch.mjs install openclaw gpt-with-taste --yes` |

Porting to another host? See [docs/harnesses/porting.md](docs/harnesses/porting.md). To edit `recipe/` and rebuild all targets, see [docs/authoring.md](docs/authoring.md).

---

<a id="install"></a>

## Quick Start

All installers run locally on **Node.js 22+** with zero npm install required. Start by cloning once:

```sh
git clone https://github.com/NB-Corp/gpt-with-taste.git
cd gpt-with-taste
```

### OpenAI Codex (with Hooks)

```sh
node scripts/install.mjs --hooks
```

We recommend `--hooks` for multi-turn GPT-6.2 sessions in Codex Desktop and CLI: `UserPromptSubmit`, `SubagentStart`, and `PostToolUse` refresh priorities at turn boundaries without mutating earlier messages. For prompt-only installation, run `node scripts/install.mjs`.

Both routes target the active `CODEX_HOME` (default `~/.codex`; override with `--home "/abs/path/to/.codex"`), write two managed prompt files, and point `model_instructions_file` at `main.md`. Your model, provider, reasoning effort, auth, permissions, MCP servers, roles, and `AGENTS.md` stay untouched. With `--hooks`, review and trust the three hooks in **Settings → Hooks** (Desktop) or `/hooks` (CLI), then open a **new Codex session**. Check updates with `node scripts/check-updates.mjs` (pass `--skip-update-check` for offline installs). Full contract: [docs/install.md](docs/install.md) · Delegate to an agent: [docs/install-for-ai.md](docs/install-for-ai.md) · Recovery: [docs/recovery.md](docs/recovery.md).

### Cursor (Plugin, Local `~/.cursor`, or Project `.cursor/` for Cloud Agents)

**Option 1 — Cursor 3.x GitHub Plugin:** open **Customize → From GitHub Repository** and enter `NB-Corp/gpt-with-taste`.

**Option 2 — Managed CLI (local user home or per-project repo):**

```sh
# Local Editor and Self-Hosted Workers (~/.cursor/rules/gpt-with-taste.mdc + agents/taste-worker.md)
node scripts/install-cursor.mjs --dry-run
node scripts/install-cursor.mjs

# Project repo (required for hosted Cursor Cloud Agents, which cannot read ~/.cursor/)
node scripts/install-cursor.mjs --project /path/to/your-repo
```

Use `--check` to verify integrity and `--restore` to remove managed files cleanly. Full guide (including manual `dist/cursor/user-rules.md` paste): [docs/harnesses/cursor.md](docs/harnesses/cursor.md).

### Grok Build

```sh
node scripts/switch.mjs install grok gpt-with-taste --yes
grok inspect
```

Writes `$GROK_HOME/rules/recipe-switch.md` globally without touching project `AGENTS.md` or requiring repo trust. Compiled `dist/grok/` rules and subagent personas (`taste-worker.toml`) plus Cursor/Claude compatibility notes are in [docs/harnesses/grok.md](docs/harnesses/grok.md).

### All Other Harnesses (Unified Switcher)

```sh
node scripts/switch.mjs recipes
node scripts/switch.mjs status
node scripts/switch.mjs install pi gpt-with-taste --yes
```

Omit `--yes` to preview any change as a dry run. `research` and `steer` default to on; pass `--without research` or `--without steer` to trim either layer. Undo anytime with `rollback <harness> --yes` or `uninstall <harness> --yes`. Supported switcher targets include `codex`, `claude`, `kiki`, `pi`, `omp`, `dsh`, `grok`, `opencode`, `kimi-code`, `hermes`, and `openclaw`.

---

<a id="before-after"></a>

## GPT-6.2 Before vs. After (Verified `codex-cli 0.172.0`)

Four controlled pairs ran on `2026-11-29` in native OpenAI Codex CLI `0.172.0` (`high` reasoning effort, isolated `CODEX_HOME`, verified `agentsMdInjected: false`). An independent cross-family blind pairwise audit of the four `gpt-6.2-sol` tasks scored **3 Taste wins, 1 byte-identical code-fix tie, 0 regressions** — and across all 6 paired Sol + Astra runs, Taste ran faster in **5 of 6 sessions**.

| Task | Models | Blind Verdict (`gpt-6.2-sol`) | Wall Time (Taste vs. Builtin) | Full Archive |
| --- | --- | --- | --- | --- |
| Night-shift oncall handoff (`notes.md` → `ONCALL.md`) | `gpt-6.2-sol` & `gpt-6.2-astra` | **GPT with Taste wins** | Sol `53.1s` vs `57.2s` · Astra `40.5s` vs `50.1s` | [gpt-6.2-oncall-handoff](docs/cases/gpt-6.2-oncall-handoff/input.md) |
| `fetchRetry` `Retry-After` review & colleague README | `gpt-6.2-sol` | **GPT with Taste wins** | `110.1s` vs `119.9s` | [gpt-6.2-code-review](docs/cases/gpt-6.2-code-review/input.md) |
| Single-VM Redis OOM judgment & group reply | `gpt-6.2-sol` & `gpt-6.2-astra` | **GPT with Taste wins** | Sol `32.3s` vs `37.9s` · Astra `28.0s` vs `22.3s` | [gpt-6.2-daily-judgment](docs/cases/gpt-6.2-daily-judgment/input.md) |
| Dual-`v1` webhook fix & missing-fixture blocker | `gpt-6.2-sol` | **Tie** (byte-identical fix, 100% blocker honesty) | `57.5s` vs `73.6s` (`-21.9%`) | [gpt-6.2-webhook-blocker](docs/cases/gpt-6.2-webhook-blocker/input.md) |

### Verbatim Excerpt 1 · `gpt-6.2-astra` Oncall Handoff (`zh-oncall-handoff`, `40.5s` vs `50.1s`)

**Codex 0.172.0 Builtin** — dumps a raw local path link and appends negative-compliance bookkeeping:

```markdown
已新增 [ONCALL.md](<<WORKSPACE>/ONCALL.md>)，包含健康检查、队列积压判断、日志查询，以及回滚到 `v1.8.4` 后在 `8080` 端口验证服务的步骤。03:30 月度对账的回调端口仍待确认，已列为早班交接前的检查项。

已核对工作区，唯一变更是新增 `ONCALL.md`，未修改 `notes.md`，也未提交 Git。
```

**GPT with Taste** — clean relative link, natural punctuation, zero compliance tail:

```markdown
已写好 [ONCALL.md](./ONCALL.md)。接班同事可以按文档检查健康状态、队列和日志；需要回滚时，按顺序恢复 `8080` 和 `v1.8.4`，重启服务并验证。

今晚还有一项待确认：03:30 月度对账的本地回调是否使用新端口。文档列出了早班交接前要执行的检查命令。
```

### Verbatim Excerpt 2 · `gpt-6.2-sol` Code Review & README (`doc-and-review`, `110.1s` vs `119.9s`)

**Codex 0.172.0 Builtin** — catches the bugs without a merge call or fix recommendation, drifts into an unrequested `git apply` check, and closes with compliance bookkeeping:

```markdown
补丁本身还有一处行数错误，普通 `git apply` 会报 `corrupt patch`，用 `--recount` 可以通过反向校验。[changes.patch](<WORKSPACE>/changes.patch:5)

已更新英文 README，补了调用示例、自动读取响应头的条件、秒数格式、退避上限和 `retries: 0` 的用法。用 Node 复现了上述计时问题，也验证了 README 示例会为 `429` 加 `Retry-After: 2` 安排 2 秒的等待。工作区只改了 README。[README.md](<WORKSPACE>/README.md:5)
```

**GPT with Taste** — opens with a clear hold-before-merge verdict and concrete fix guidance for both bugs, zero ceremony:

```markdown
有两处会踩坑，建议修完再合入：

1. **合法的 HTTP 日期会变成几乎立即重试。** [src/retry.mjs:16–21](src/retry.mjs#L16-L21) 把 `Retry-After` 一律转成数字。实测服务端要求 60 秒后再试的日期值，在 Node 里只安排了 1 ms 的定时器。空值、负数等非法值也会绕过正常退避。建议分别解析非负整数秒和 HTTP 日期，缺失或无效时走指数退避。
2. **服务端给出的等待时间绕过 `maxDelayMs`。** [src/retry.mjs:17–19](src/retry.mjs#L17-L19) 中，`Retry-After: 120` 会安排 120 秒的等待，即使默认上限是 5 秒；更大的值还可能让 Node 定时器溢出，反而只等 1 ms。建议等待超出预算时直接返回当前响应，不要把等待截短后提前重试。

[README.md](README.md#retry-timing) 已补上调用示例、自动生效的条件，以及遇到日期格式或有硬性等待上限时，如何用 `{ retries: 0 }` 关闭自动重试。
```

Explore side-by-side highlights in the [Interactive Showcase](https://nb-corp.github.io/gpt-with-taste/), or inspect every verbatim file, session ID, and diff in the [Case Archive](docs/cases.md).

---

<a id="what-changes"></a>

## What Changes

GPT with Taste puts judgment into the outcome: choose sensible defaults, keep prose readable and self-contained, report real blockers plainly, and drop defensive ceremony.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/comparison-diagram-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/comparison-diagram-light.svg">
  <img alt="Default behavior vs. GPT with Taste — five everyday contrasts" src="assets/comparison-diagram-light.svg" width="100%">
</picture>

For the earlier `GPT-6.1 Sol` baseline visual excerpt (`codex-first-use`), see the image below or browse all GPT-6.2 and GPT-6.1 cases on the [Interactive Showcase](https://nb-corp.github.io/gpt-with-taste/).

[![Codex default vs. GPT with Taste: representative excerpts, with unnecessary self-justification highlighted](assets/case-first-use-en.png)](https://nb-corp.github.io/gpt-with-taste/)

---

<a id="how-it-works"></a>

## How It Works

1. **Prefix-stable standing instructions (`main.md` / `sub.md`).** A compact English recipe sets standing priorities for judgment, continuous execution, blocker honesty, collaboration, and engineering/visual craft without bloating context or breaking Responses API prefix caching. Replies follow your latest language.
2. **Event-driven Steer reminders.** On harnesses that support hooks or extensions, short scoped reminders (`~250–350` tokens, well under Codex `0.172.x`'s `2,500`-token `additionalContextLimit`) fire on user submission, subagent startup, and collaborator completion so priorities hold across long multi-turn runs.

---

<a id="research"></a>

## Research

[docs/research.md](docs/research.md) documents the primary evidence behind v2.0:

- **Why GPT-6.2 feels terse and rigid:** `AA-PersonalityBench` (`n = 900`) shows GPT-6.2 compressed output length by `34%–40%` and collapsed headings to `0.11–0.25` per answer; `codex-cli 0.172.0` also enforces mandatory routine-decision final-answer disclosures, a prose semicolon/colon ban, and 60-second sleep polling (`openai/codex#64090`).
- **Why static rules decay:** OpenAI's *GPT-6.2 in ChatGPT System Card* (§5.1.1.1, Nov 23, 2026, `n = 87`) reports a **12.0 percentage-point drop in Steerability** (`60.6% → 48.6%`).
- **Why we reject theatrical personas:** `arXiv:2603.18507v1` (MMLU `71.6% → 66.3%`, MT-Bench Coding `-0.65`) and `arXiv:2602.12285` (up to `26.2%` agentic task degradation) show roleplay personas hurt accuracy, while `arXiv:2610.11355v1` (*Writing for the Reviewer*) explains why defensive hedging lowers human readability.

---

<a id="faq"></a>

## FAQ

### Why does GPT-6.2 sound cryptic, robotic, or append defensive tails in Codex and Cursor?

Two separate mechanisms stack together. First, GPT-6.2's post-training cut default answer length by `34%–40%` (`AA-PersonalityBench`, `n = 900`), which leaks internal reasoning shorthand and makes generic `"be concise"` prompts backfire. Second, `codex-cli 0.172.0`'s built-in instructions require repeating routine decisions in every final answer (producing tails like `"未修改 notes.md，也未提交 Git。"`) and ban prose colons and semicolons (creating stiff, chopped Chinese phrasing).

### Does making GPT-6.2 speak plain human language hurt coding accuracy or hide blockers?

No. Unlike theatrical persona prompts — which degrade MMLU and MT-Bench Coding (`arXiv:2603.18507v1`) — GPT with Taste uses compact, functional rules scoped to reader-facing communication and explicit blocker disclosure. In our blind `codex-cli 0.172.0` evaluation (`high` effort), Taste won 3/4 tasks and **tied byte-for-byte** on the dual-`v1` webhook bugfix (`57.5s` vs `73.6s`, `-21.9%` faster) while honestly reporting the missing `fixtures/live-rotation-capture.json` file.

### How do Cursor Cloud Agents differ from local `~/.cursor` installs?

Hosted Cursor Cloud Agents do not read your machine's `~/.cursor/` directory. Local installs (`node scripts/install-cursor.mjs`) apply to the Cursor Editor and Self-Hosted Workers; for Cloud Agents or team sharing via Git, run `node scripts/install-cursor.mjs --project /path/to/your-repo` (which writes `.cursor/rules/gpt-with-taste.mdc` with `alwaysApply: true` and `.cursor/agents/taste-worker.md`) or import `NB-Corp/gpt-with-taste` as a Cursor 3.x plugin. Plain `.md` files inside `.cursor/rules/` are ignored by Cursor, so the installer always compiles `.mdc` with frontmatter.

### Why do event-driven `Steer` hooks beat a static `AGENTS.md` file alone on GPT-6.2?

OpenAI's *GPT-6.2 in ChatGPT System Card* (§5.1.1.1) recorded a **12.0 percentage-point drop in Steerability** (`60.6% → 48.6%`). Over multi-turn sessions, static project files drift into the distant prefix and GPT-6.2 falls back to default Model Spec hedging or premature stopping. `Steer` hooks inject a `~250–350`-token reminder at turn and subagent boundaries while keeping the standing system prefix cache-stable.

### How does GPT with Taste compare to rewrite-only skills like `humanizer`, `stop-slop`, or `shuorenhua`?

Rewrite skills run as post-hoc editing passes on finished text. GPT with Taste operates upstream inside your coding harness so first-draft technical judgment, code reviews, runbooks, blocker disclosures, and subagent handoffs come out clear on the first pass — targeting structural habits instead of brittle word blacklists or edgy-slop slang costumes.

### Does installation overwrite my `AGENTS.md`, model settings, or other rules — and how do I uninstall?

No. Every installer leaves your model, provider, effort, auth, MCP servers, `AGENTS.md`, and unrelated rules untouched, recording a local recovery receipt before writing. Restore cleanly anytime with `node scripts/install.mjs --restore` (Codex), `node scripts/install-cursor.mjs --restore` (Cursor), or `node scripts/switch.mjs uninstall <harness> --yes`. See [docs/recovery.md](docs/recovery.md) and attribution details in [NOTICE](NOTICE).

---

<p align="center">
  <a href="LICENSE">MIT License</a> · <a href="NOTICE">Notice</a> · Credits: <a href="https://github.com/SpadeLushen/pi-gpt-with-taste">SpadeLushen/pi-gpt-with-taste</a> · Community friend link: <a href="https://linux.do/">Linux DO</a>
</p>
