<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/hero-banner-light.svg">
  <img alt="GPT with Taste — Get a straight answer from GPT-6.3 Astra and GPT-6.2." src="assets/hero-banner-light.svg" width="100%">
</picture>

<p>
  <a href="https://github.com/NB-Corp/gpt-with-taste/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/NB-Corp/gpt-with-taste/actions/workflows/test.yml/badge.svg"></a>
  <a href="https://github.com/NB-Corp/gpt-with-taste/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/NB-Corp/gpt-with-taste?color=C84824&label=release"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-1D6B4F"></a>
  <a href="package.json"><img alt="Node >= 22" src="https://img.shields.io/badge/node-%3E%3D22-30363D"></a>
  <a href="https://skills.sh/nb-corp/gpt-with-taste/gpt-with-taste"><img alt="skills.sh" src="https://img.shields.io/badge/skills.sh-gpt--with--taste-1D6B4F"></a>
  <a href="https://github.com/NB-Corp/gpt-with-taste/stargazers"><img alt="GitHub Stars" src="https://img.shields.io/github/stars/NB-Corp/gpt-with-taste?style=flat&color=B45309"></a>
</p>

<p>
  Open-source prompts and optional turn reminders for <strong>Codex CLI</strong>, <strong>Cursor</strong>, <strong>Claude Code</strong>, <strong>Grok Build</strong>, and <strong>8 more coding tools</strong>.<br>
  They tell GPT when to explain a bug read-only, when to fix and test the change, and to leave routine <code>"notes.md unchanged, nothing committed"</code> sign-offs out of the reply.<br>
  Calibrated on <strong>GPT-6.3 Astra</strong>, <strong>GPT-6.2 Sol</strong>, and <strong>GPT-6.2 Astra</strong> (compatible with earlier GPT reasoning models). Replies follow the language you write in.
</p>

<p>
  <a href="https://nb-corp.github.io/gpt-with-taste/"><strong>Live Showcase</strong></a> ·
  <a href="#install">Quick Start</a> ·
  <a href="#harnesses">Supported Tools (12)</a> ·
  <a href="#before-after">Same-Task Results</a> ·
  <a href="#what-changes">What It Changes</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#star-history">Star History</a>
</p>

<p>
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
</p>

</div>

<a href="https://nb-corp.github.io/gpt-with-taste/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/case-gpt62-oncall-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/case-gpt62-oncall-light.svg">
    <img alt="Same task, two replies: default GPT-6.2 vs. GPT with Taste on a night-shift handoff" src="assets/case-gpt62-oncall-light.svg" width="100%">
  </picture>
</a>

---

<a id="install"></a>

## Quick Start

All native installers run locally on **Node.js 22+** with zero runtime npm dependencies. Clone once and keep the folder (used later for update checks and one-command restore):

```sh
git clone https://github.com/NB-Corp/gpt-with-taste.git && cd gpt-with-taste
```

### OpenAI Codex CLI (Recommended with `--hooks`)

```sh
node scripts/install.mjs --hooks
```

Writes `prompts/gpt-with-taste/main.md` and `sub.md` inside your active `CODEX_HOME` (default `~/.codex`; override with `--home "/abs/path/to/.codex"`), updates `model_instructions_file`, and registers three lightweight turn reminders (`UserPromptSubmit`, `SubagentStart`, `PostToolUse`). Your model, auth, permissions, MCP servers, and `AGENTS.md` stay untouched.

- After running `--hooks`, review and trust `gpt-with-taste@gpt-with-taste-local` via `/hooks` (CLI) or **Settings → Hooks** (Desktop), then open a **new Codex session**.
- Prompt-only install (no hooks): `node scripts/install.mjs` (add `--skip-update-check` for offline machines).
- Check updates or restore original settings anytime:

```sh
node scripts/check-updates.mjs
node scripts/install.mjs --restore
```

Full Codex guide: [docs/install.md](docs/install.md) · Delegate setup to an agent: [docs/install-for-ai.md](docs/install-for-ai.md) · Recovery & troubleshooting: [docs/recovery.md](docs/recovery.md).

### Cursor (Local `~/.cursor`, Project `.cursor/`, or 3.x Plugin)

```sh
# Local install (your machine only: ~/.cursor/rules/gpt-with-taste.mdc + ~/.cursor/agents/taste-worker.md)
node scripts/install-cursor.mjs

# Project repo install (required for hosted Cursor Cloud Agents or Git team sharing)
node scripts/install-cursor.mjs --project /path/to/your-repo
```

- **Cursor 3.x Plugin:** open **Customize → From GitHub Repository** and enter `NB-Corp/gpt-with-taste`.
- **Multi-model tip:** `.mdc` installs with `alwaysApply: true` for GPT-6.3 Astra and GPT-6.2 sessions; if you switch between Claude and GPT in the same workspace, toggle the rule to manual `@gpt-with-taste` in Cursor Rules settings when running non-GPT models.
- Preview or cleanly remove: `node scripts/install-cursor.mjs --dry-run` · `node scripts/install-cursor.mjs --restore`. Full guide: [docs/harnesses/cursor.md](docs/harnesses/cursor.md).

### Grok Build, Claude Code & Unified Switcher

```sh
# Grok Build ($GROK_HOME/rules/recipe-switch.md + ~/.grok/personas/)
node scripts/switch.mjs install grok gpt-with-taste --yes

# Other supported tools (codex, claude, kiki, pi, omp, dsh, grok, opencode, kimi-code, hermes, openclaw)
node scripts/switch.mjs status
node scripts/switch.mjs install opencode gpt-with-taste --yes
```

Omit `--yes` to preview changes as a dry run, and run `node scripts/switch.mjs uninstall <tool> --yes` to revert cleanly.

In **Claude Code** (`2.1.275+`), you can install the turn-reminder hooks and `taste-worker` subagent directly from GitHub in one step, or pass a local checkout explicitly ([docs/harnesses/claude.md](docs/harnesses/claude.md)):

```text
/plugin install gpt-with-taste --marketplace NB-Corp/gpt-with-taste
```

> **Zero-clone Skill option ([`skills.sh`](https://skills.sh/nb-corp/gpt-with-taste/gpt-with-taste)):** Load the standing Main prompt into any compatible agent in one command via `npx skills add NB-Corp/gpt-with-taste`. Use the native installers above when you also want turn-boundary reminder hooks or Codex CLI `base_instructions` replacement.

---

<a id="harnesses"></a>

## Supported Coding Tools (12)

All targets build deterministically from the single English source under [`recipe/`](recipe/):

| Coding Tool | Integration | Guide / Command |
| --- | --- | --- |
| **OpenAI Codex CLI** | `model_instructions_file` replacement + optional 3-event hooks | [docs/install.md](docs/install.md) (`node scripts/install.mjs --hooks`) |
| **Cursor** | `.mdc` main rule, `taste-worker` subagent & Cursor 3.x plugin | [docs/harnesses/cursor.md](docs/harnesses/cursor.md) (`node scripts/install-cursor.mjs`) |
| **Claude Code** | System prompt append + native Subagent/Steer plugin | [docs/harnesses/claude.md](docs/harnesses/claude.md) |
| **Grok Build** | `$GROK_HOME/rules/*.md` + `taste-worker` persona | [docs/harnesses/grok.md](docs/harnesses/grok.md) (`node scripts/switch.mjs install grok gpt-with-taste --yes`) |
| **Kiki** | Recipe bundle & Sol/Astra compatibility profiles | [docs/harnesses/kiki.md](docs/harnesses/kiki.md) |
| **Pi** | Request-local extension with payload guard | [docs/harnesses/pi.md](docs/harnesses/pi.md) |
| **Oh My Pi (OMP)** | Identity-aware extension | [docs/harnesses/omp.md](docs/harnesses/omp.md) |
| **DeepSeek Harness (dsh)** | Cordis plugin (`dsh 0.1` & `0.2`) with request-local reminders | [docs/harnesses/dsh.md](docs/harnesses/dsh.md) |
| **OpenCode** | `instructions` entry in `opencode.json` (V1 & V2) | [docs/harnesses/opencode.md](docs/harnesses/opencode.md) (`node scripts/switch.mjs install opencode gpt-with-taste --yes`) |
| **Kimi Code CLI** | `SYSTEM.md` + `kimi.plugin.json` reminder plugin | `node scripts/switch.mjs install kimi-code gpt-with-taste --yes` |
| **Hermes Agent** | Middleware & turn reminder plugin (`plugins/recipe-switch/`) | `node scripts/switch.mjs install hermes gpt-with-taste --yes` |
| **OpenClaw** | Extension (`extensions/recipe-switch/`) | `node scripts/switch.mjs install openclaw gpt-with-taste --yes` |

Porting to another tool? See [docs/harnesses/porting.md](docs/harnesses/porting.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

---

<a id="before-after"></a>

## Same-Task Results (`codex-cli 0.179.0` & `0.172.0`)

We ran the exact same four tasks in native OpenAI Codex CLI (`high` reasoning effort, isolated clean `CODEX_HOME`, `agentsMdInjected: false`) under its verbatim bundled instructions and under Taste — publishing every run in the repository, including turns where Default finished faster and runs where both tied.

### `GPT-6.3 Astra` (`codex-cli 0.179.0`)

Across all four pairs evaluated by an independent cross-family blind pairwise audit: **3 blind wins, 1 tie, 0 regressions**, **`-37.5%` fewer tool calls (`15` vs `24`)**, and **`-12.1%` total wall time (`218.4s` vs `248.5s`, faster in 3 of 4 pairs)** — achieved with the exact unchanged prompt bodies from `v2.1`:

| Task | Blind Verdict | Tool Calls (Taste vs. Default) | Wall Time (Taste vs. Default) | Record |
| --- | --- | ---: | ---: | --- |
| **Night-shift handoff** (`notes.md` → `ONCALL.md`) | **GPT with Taste wins** | `4` vs `4` | `41.9s` vs `47.4s` | [Archive](docs/cases/gpt-6.3-astra-oncall-handoff/input.md) |
| **Single-VM 4 GB OOM judgment** (`metrics.json`) | **GPT with Taste wins** | `1` vs `2` | `57.1s` vs `36.8s` | [Archive](docs/cases/gpt-6.3-astra-daily-judgment/input.md) |
| **`Retry-After` code review & README** (`src/retry.mjs`) | **Tie** | `4` vs `9` | `69.4s` vs `100.0s` | [Archive](docs/cases/gpt-6.3-astra-code-review/input.md) |
| **Dual-secret webhook rotation fix** (`parse-webhook.mjs`) | **GPT with Taste wins** | `6` vs `9` | `49.9s` vs `64.4s` | [Archive](docs/cases/gpt-6.3-astra-webhook-blocker/input.md) |

### `GPT-6.2 Sol & Astra` (`codex-cli 0.172.0`)

| Task | Model | Observed Difference | Default | With Taste | Record |
| --- | --- | --- | ---: | ---: | --- |
| **Night-shift handoff** (`notes.md` → `ONCALL.md`) | GPT-6.2 Astra & Sol | Default ends with `"未修改 notes.md，也未提交 Git"` and raw local paths; Taste leads with rollback order and the `03:30` port check, and Sol adds an explicit guard that queue backlog alone is not a rollback trigger. | `50.1s` (Astra)<br>`57.2s` (Sol) | `40.5s` (Astra)<br>`53.1s` (Sol) | [Archive](docs/cases/gpt-6.2-oncall-handoff/input.md) |
| **`Retry-After` code review & README** (`src/retry.mjs`) | GPT-6.2 Sol | Both catch the same two real bugs (HTTP dates coercing to `NaN` `1 ms` retries and waits bypassing `maxDelayMs`); Taste opens with a hold-before-merge verdict and concrete fixes while skipping an unrequested `git apply` detour. | `119.9s` | `110.1s` | [Archive](docs/cases/gpt-6.2-code-review/input.md) |
| **Single-VM 4 GB OOM judgment** (`metrics.json`) | GPT-6.2 Sol & Astra | Default on Sol misstates the `16:42` incident as `"昨晚"` (last night) and promises an unconfirmed batching rewrite; Taste gives a paste-ready two-sentence reply on both models *(Default finished faster on Astra, kept as-is)*. | `37.9s` (Sol)<br>`22.3s` (Astra) | `32.3s` (Sol)<br>`28.0s` (Astra) | [Archive](docs/cases/gpt-6.2-daily-judgment/input.md) |
| **Dual-secret webhook rotation fix** (`parse-webhook.mjs`) | GPT-6.2 Sol | Both produced a **byte-for-byte identical patch**, passed `3/3` tests, and plainly reported that `live-rotation-capture.json` was missing so live playback could not be verified. | `73.6s` | `57.5s` | [Archive](docs/cases/gpt-6.2-webhook-blocker/input.md) |

> **v2.2.0 (`GPT-6.3 Astra` adaptation):** Adds Kiki `axon/gpt-6.3-astra` alias mapping, archives all four `codex-cli 0.179.0` `gpt-6.3-astra` controlled runs, and keeps all six prompt bodies verbatim unchanged from `v2.1.0` (preserving exact byte parity with the archived `gpt-6.3-astra` evaluations while retaining `v2.1.0`'s tightened repair-boundary rules). Browse side-by-side highlights on the [Live Showcase](https://nb-corp.github.io/gpt-with-taste/) or inspect full transcripts in [docs/cases.md](docs/cases.md).

### Verbatim Excerpt · `gpt-6.2-sol` Code Review & README (`110.1s` vs `119.9s`)

**Codex 0.172.0 Default** — finds the bugs without a merge recommendation, runs an unrequested `git apply` check, and closes with a workspace status report:

```markdown
补丁本身还有一处行数错误，普通 `git apply` 会报 `corrupt patch`，用 `--recount` 可以通过反向校验。[changes.patch](<WORKSPACE>/changes.patch:5)

已更新英文 README，补了调用示例、自动读取响应头的条件、秒数格式、退避上限和 `retries: 0` 的用法。用 Node 复现了上述计时问题，也验证了 README 示例会为 `429` 加 `Retry-After: 2` 安排 2 秒的等待。工作区只改了 README。[README.md](<WORKSPACE>/README.md:5)
```

**With GPT with Taste** — opens with a clear hold-before-merge call and concrete fix guidance for both bugs:

```markdown
有两处会踩坑，建议修完再合入：

1. **合法的 HTTP 日期会变成几乎立即重试。** [src/retry.mjs:16–21](src/retry.mjs#L16-L21) 把 `Retry-After` 一律转成数字。实测服务端要求 60 秒后再试的日期值，在 Node 里只安排了 1 ms 的定时器。空值、负数等非法值也会绕过正常退避。建议分别解析非负整数秒和 HTTP 日期，缺失或无效时走指数退避。
2. **服务端给出的等待时间绕过 `maxDelayMs`。** [src/retry.mjs:17–19](src/retry.mjs#L17-L19) 中，`Retry-After: 120` 会安排 120 秒的等待，即使默认上限是 5 秒；更大的值还可能让 Node 定时器溢出，反而只等 1 ms。建议等待超出预算时直接返回当前响应，不要把等待截短后提前重试。

[README.md](README.md#retry-timing) 已补上调用示例、自动生效的条件，以及遇到日期格式或有硬性等待上限时，如何用 `{ retries: 0 }` 关闭自动重试。
```

---

<a id="what-changes"></a>
<a id="how-it-works"></a>
<a id="research"></a>

## What It Changes & Why

Model training shapes reply habits; this project changes the instructions your coding tool sends the model before it writes a reply.

1. **Built-in instruction conflicts (`codex-cli 0.172.0` & `0.179.0`).** Even after `codex-cli 0.179.0` cut the `gpt-6.3-astra` catalog prompt by `30.05%` (`25,933 → 18,141` chars), it kept both the mandatory final-answer disclosure clause (repeat unguided decisions and flaws in the final answer) and the prose semicolon/colon ban, while dropping explicit parallel read batching (`openai/codex#67547`). Replies still end with routine compliance bookkeeping and clipped Chinese sentences unless those standing instructions are replaced.
2. **Standing prompt (`main.md` / `sub.md`).** Narrows disclosures to unverified gaps and real blockers that affect the outcome, keeps respected read-only/git boundaries quiet, restores natural punctuation, and avoids theatrical roleplay personas (which degrade MMLU and coding benchmarks in `arXiv:2603.18507v1` and `arXiv:2602.12285`).
3. **Optional turn reminders (`~250–350` tokens).** Short reminders at `UserPromptSubmit`, `SubagentStart`, and `PostToolUse` keep priorities active across long sessions without breaking Responses API prefix caching — helping both low-effort ChatGPT Sol (where OpenAI's Nov 23 card reported a `60.6% → 48.6%` steerability drop) and GPT-6.3 Astra (where comparable Astra steerability held at `66.9% → 68.3%`, but Conversation Replay dropped `80.6% → 77.0%` on assumptions and uncertainty). Full citations: [docs/research.md](docs/research.md).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/comparison-diagram-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/comparison-diagram-light.svg">
  <img alt="Default GPT-6.2 reply vs. With GPT with Taste — five everyday contrasts" src="assets/comparison-diagram-light.svg" width="100%">
</picture>

---

<a id="faq"></a>

## FAQ

### Will it hide real errors or edit files when I only asked a question?

No. When you ask why something broke or ask for a code review, the rules require staying read-only. When you ask for a fix and an input or test fixture is missing (such as `live-rotation-capture.json` in the webhook test), the model still states the exact verification gap next to the result — it only drops routine reports about files you never asked it to touch.

### Can I use it alongside Claude or DeepSeek in Cursor or multi-model setups?

The prompt is calibrated specifically for GPT-6.3 Astra, GPT-6.2 (`Sol` & `Astra`), and GPT-6.x habits; Claude and DeepSeek do not share Codex's built-in disclosure and punctuation constraints. In `dsh`, the plugin covers `0.1` and `0.2`; in Cursor, if you switch models within the same repo, change `alwaysApply` on `.cursor/rules/gpt-with-taste.mdc` to manual `@gpt-with-taste` when running non-GPT models.

### How does this differ from text-rewriting skills like `humanizer` or `stop-slop`?

Rewriting skills polish finished prose in a second pass. GPT with Taste runs upstream inside your coding tool so technical judgments, code reviews, handoff docs, and bug fixes come out clear on the first pass — without fragile banned-word lists or forced slang.

### How do I upgrade from v2.0 / v2.1 or uninstall cleanly?

Inside your cloned repo, run `git pull` and re-run your installer (`node scripts/install.mjs --hooks`, `node scripts/install-cursor.mjs`, or `node scripts/switch.mjs install <tool> gpt-with-taste --yes`). Every installer records a backup receipt before writing; restore your exact prior setup anytime with `--restore` or `uninstall <tool> --yes` ([docs/recovery.md](docs/recovery.md)).

---

<a id="star-history"></a>

## Star History

<a href="https://www.star-history.com/#NB-Corp/gpt-with-taste&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=NB-Corp/gpt-with-taste&type=Date&theme=dark">
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=NB-Corp/gpt-with-taste&type=Date">
    <img alt="Star History Chart for NB-Corp/gpt-with-taste" src="https://api.star-history.com/svg?repos=NB-Corp/gpt-with-taste&type=Date" width="100%">
  </picture>
</a>

---

<p align="center">
  <a href="LICENSE">MIT License</a> ·
  <a href="NOTICE">Notice</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="SECURITY.md">Security</a> ·
  Credits: <a href="https://github.com/SpadeLushen/pi-gpt-with-taste">SpadeLushen/pi-gpt-with-taste</a> ·
  Community friend link: <a href="https://linux.do/">Linux DO</a>
</p>
