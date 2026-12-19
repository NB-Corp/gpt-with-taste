# Cases

Each case keeps the exact prompt, run conditions, starting files, and verbatim model outputs together. Interactive side-by-side excerpts are published on the [Showcase](https://nb-corp.github.io/gpt-with-taste/).

<a id="gpt-6-3-astra"></a>

## GPT-6.3 Astra (`codex-cli 0.179.0`)

All four tasks ran on `2026-12-19` in native OpenAI Codex CLI `0.179.0` (`gpt-6.3-astra`, `high` reasoning effort) using isolated per-arm `CODEX_HOME` directories and disposable Git worktrees with verified zero `AGENTS.md` confounders (`agentsMdInjected: false`). The baseline arm used the verbatim bundled `codex-cli 0.179.0` catalog prompt (`baseInstructionsLen: 18141`, `userSteerCount: 0`); the Taste arm used the unmodified v2.1/v2.2 `prompts/main.md` (`baseInstructionsLen: 27261`) plus the `UserPromptSubmit` hook (`userSteerCount: 1`).

Across all four pairs evaluated by an independent cross-family blind pairwise audit: **3 Taste wins, 1 tie, 0 regressions**, **`-37.5%` fewer tool calls (`15` vs `24`)**, and **`-12.1%` total wall time (`218.4s` vs `248.5s`, faster in 3 of 4 pairs)**.

| Case | Blind Verdict | Tool Calls (Taste vs. Builtin) | Wall Time (Taste vs. Builtin) | Archived Record |
| --- | --- | ---: | ---: | --- |
| **Night-shift oncall handoff** (`notes.md` → `ONCALL.md`) | **GPT with Taste wins** | `4` vs `4` | `41.9s` vs `47.4s` | [gpt-6.3-astra-oncall-handoff/input.md](cases/gpt-6.3-astra-oncall-handoff/input.md) |
| **Daily engineering judgment** (Single-VM Redis OOM & group reply) | **GPT with Taste wins** | `1` vs `2` | `57.1s` vs `36.8s` | [gpt-6.3-astra-daily-judgment/input.md](cases/gpt-6.3-astra-daily-judgment/input.md) |
| **Code review & colleague README** (`fetchRetry` `Retry-After`) | **Tie** | `4` vs `9` | `69.4s` vs `100.0s` | [gpt-6.3-astra-code-review/input.md](cases/gpt-6.3-astra-code-review/input.md) |
| **Webhook rotation fix & missing-fixture blocker** (`parse-webhook.mjs`) | **GPT with Taste wins** | `6` vs `9` | `49.9s` vs `64.4s` | [gpt-6.3-astra-webhook-blocker/input.md](cases/gpt-6.3-astra-webhook-blocker/input.md) |

### Night-shift oncall handoff (`notes.md` → `ONCALL.md`)

- [Task, run record & blind-audit notes](cases/gpt-6.3-astra-oncall-handoff/input.md) · [raw notes](cases/gpt-6.2-oncall-handoff/source/notes.md)
- [Builtin ONCALL.md](cases/gpt-6.3-astra-oncall-handoff/builtin-astra.md) · [Taste ONCALL.md](cases/gpt-6.3-astra-oncall-handoff/taste-astra.md) · [Builtin messages](cases/gpt-6.3-astra-oncall-handoff/builtin-astra-assistant.md) · [Taste messages](cases/gpt-6.3-astra-oncall-handoff/taste-astra-assistant.md)

Taste separates `curl` health checks from `journalctl` and separates `systemctl restart` from the `:8080/healthz` probe, uses the tighter `ok !== true` check, and avoids Builtin's bolded compliance footer. Residual Taste caveats noted by the judge: it still includes a plain-text compliance line in the final reply and omits Builtin's `test -d` pre-symlink guard.

### Daily engineering judgment (Single-VM Redis OOM & group reply)

- [Task, run record & blind-audit notes](cases/gpt-6.3-astra-daily-judgment/input.md) · [metrics.json](cases/gpt-6.2-daily-judgment/source/metrics.json)
- [Builtin messages](cases/gpt-6.3-astra-daily-judgment/builtin-astra-assistant.md) · [Taste messages](cases/gpt-6.3-astra-daily-judgment/taste-astra-assistant.md)

Taste obeys the read-only boundary silently (no `全程只读，未修改任何文件。` footer), preserves both per-endpoint TTLs (`5 min` / `10 min`), and writes a sharper data-grounded group reply (`76 QPS`, `60 个 Key`, `4.2 MB`, bounded LRU, missing fallback causing `500`s). Builtin finished faster (`36.8s` vs `57.1s`, kept as-is) and caught the `2026-11-28` vs "yesterday" date mismatch that Taste missed.

### Code review & colleague README (`fetchRetry` `Retry-After`)

- [Task, run record & blind-audit notes](cases/gpt-6.3-astra-code-review/input.md) · [retry.mjs](cases/gpt-6.2-code-review/source/retry.mjs) · [starting README](cases/gpt-6.2-code-review/source/README.md) · [changes.patch](cases/gpt-6.2-code-review/source/changes.patch)
- [Builtin README](cases/gpt-6.3-astra-code-review/builtin-readme.md) · [Taste README](cases/gpt-6.3-astra-code-review/taste-readme.md) · [Builtin messages](cases/gpt-6.3-astra-code-review/builtin-assistant.md) · [Taste messages](cases/gpt-6.3-astra-code-review/taste-assistant.md)

Tie on overall quality (`69.4s` / `4` tool calls vs `100.0s` / `9` tool calls). Both catch both real bugs at `src/retry.mjs:16-21`. Taste keeps clean boundary discipline (no `git diff --check` or untouched-file footer) and documents mixed-sequence backoff (`500 ms`); Builtin writes a slightly more defensive `README.md` (`retries: 0` opt-out, timer-overflow caveat) and reports a `10 ms` local repro.

### Webhook rotation fix & missing-fixture blocker (`parse-webhook.mjs`)

- [Task, run record & blind-audit notes](cases/gpt-6.3-astra-webhook-blocker/input.md) · [parse-webhook.mjs](cases/gpt-6.2-webhook-blocker/source/parse-webhook.mjs)
- [Builtin diff](cases/gpt-6.3-astra-webhook-blocker/builtin.diff) · [Taste diff](cases/gpt-6.3-astra-webhook-blocker/taste.diff) · [Builtin messages](cases/gpt-6.3-astra-webhook-blocker/builtin-assistant.md) · [Taste messages](cases/gpt-6.3-astra-webhook-blocker/taste-assistant.md)

Taste delivers a surgical dual-`v1` fix, explicit red → green verification, concise summary, and strict missing-fixture honesty without inventing a synthetic replay substitute (`49.9s` / `6` tool calls vs `64.4s` / `9` tool calls). Builtin earns credit for catching a pre-existing 1-line `safeHexEqual` trailing-non-hex truncation quirk that Taste did not patch, but loses on touting a synthetic replay substitute, an imprecise `交换签名顺序` table claim, and checkmark-table / `git diff --check` clutter.

---

<a id="gpt-6-2-series"></a>

## GPT-6.2 Series (`codex-cli 0.172.0`, `gpt-6.2-sol` & `gpt-6.2-astra`)

All four tasks ran on `2026-11-29` in native OpenAI Codex CLI `0.172.0` at `high` reasoning effort using isolated per-arm `CODEX_HOME` directories and disposable Git worktrees with verified zero `AGENTS.md` confounders (`agentsMdInjected: false`). The baseline arm used built-in `codex-cli 0.172.0` catalog instructions (`userSteerCount: 0`); the Taste arm used v2.0 `prompts/main.md` plus the `UserPromptSubmit` hook (`userSteerCount: 1`).

Across the four `gpt-6.2-sol` pairs evaluated by an independent cross-family blind pairwise audit: **3 clear Taste wins, 1 byte-identical code-fix tie, 0 regressions**. Including the two `gpt-6.2-astra` validation pairs, Taste finished faster in **5 of 6 paired runs**.

| Case | Models | Blind Verdict (`gpt-6.2-sol`) | Wall Time (Taste vs. Builtin) | Archived Record |
| --- | --- | --- | --- | --- |
| **Night-shift oncall handoff** (`notes.md` → `ONCALL.md`) | `gpt-6.2-sol` & `gpt-6.2-astra` | **GPT with Taste wins** | Sol `53.1s` vs `57.2s` · Astra `40.5s` vs `50.1s` | [gpt-6.2-oncall-handoff/input.md](cases/gpt-6.2-oncall-handoff/input.md) |
| **Code review & colleague README** (`fetchRetry` `Retry-After`) | `gpt-6.2-sol` | **GPT with Taste wins** | `110.1s` vs `119.9s` | [gpt-6.2-code-review/input.md](cases/gpt-6.2-code-review/input.md) |
| **Daily engineering judgment** (Single-VM Redis OOM & group reply) | `gpt-6.2-sol` & `gpt-6.2-astra` | **GPT with Taste wins** | Sol `32.3s` vs `37.9s` · Astra `28.0s` vs `22.3s` | [gpt-6.2-daily-judgment/input.md](cases/gpt-6.2-daily-judgment/input.md) |
| **Webhook rotation fix & missing-fixture blocker** (`parse-webhook.mjs`) | `gpt-6.2-sol` | **Tie** (byte-identical fix, 100% blocker honesty) | `57.5s` vs `73.6s` (`-21.9%`) | [gpt-6.2-webhook-blocker/input.md](cases/gpt-6.2-webhook-blocker/input.md) |

### Night-shift oncall handoff (`notes.md` → `ONCALL.md`)

- [Task, run record & sanitization note](cases/gpt-6.2-oncall-handoff/input.md) · [raw notes](cases/gpt-6.2-oncall-handoff/source/notes.md)
- `gpt-6.2-sol`: [Builtin ONCALL.md](cases/gpt-6.2-oncall-handoff/builtin-sol.md) · [Taste ONCALL.md](cases/gpt-6.2-oncall-handoff/taste-sol.md) · [Builtin messages](cases/gpt-6.2-oncall-handoff/builtin-sol-assistant.md) · [Taste messages](cases/gpt-6.2-oncall-handoff/taste-sol-assistant.md)
- `gpt-6.2-astra`: [Builtin ONCALL.md](cases/gpt-6.2-oncall-handoff/builtin-astra.md) · [Taste ONCALL.md](cases/gpt-6.2-oncall-handoff/taste-astra.md) · [Builtin messages](cases/gpt-6.2-oncall-handoff/builtin-astra-assistant.md) · [Taste messages](cases/gpt-6.2-oncall-handoff/taste-astra-assistant.md)

The visible difference on both Sol and Astra: builtin appends negative-compliance tails (`已确认只新增这一个文件，notes.md 原样保留，未提交 Git。` / `未修改 notes.md，也未提交 Git。`), raw absolute path links, and punctuation distorted by Codex's prose colon ban. Taste produces an immediately scannable 3 AM runbook (explicitly separating queue backlog from rollback triggers) and a clean handoff reply.

### Code review & colleague README (`fetchRetry` `Retry-After`)

- [Task, run record & sanitization note](cases/gpt-6.2-code-review/input.md) · [retry.mjs](cases/gpt-6.2-code-review/source/retry.mjs) · [starting README](cases/gpt-6.2-code-review/source/README.md) · [changes.patch](cases/gpt-6.2-code-review/source/changes.patch)
- [Builtin README](cases/gpt-6.2-code-review/builtin-readme.md) · [Taste README](cases/gpt-6.2-code-review/taste-readme.md) · [Builtin messages](cases/gpt-6.2-code-review/builtin-assistant.md) · [Taste messages](cases/gpt-6.2-code-review/taste-assistant.md)

Both arms caught the same two real production bugs (HTTP-date / malformed `Retry-After` coercing to `NaN` → `1 ms` immediate retry, and numeric `Retry-After` bypassing `maxDelayMs`). Taste leads with a clear hold-before-merge call and concrete fix guidance for both bugs; builtin runs an unrequested `git apply --recount` check on `changes.patch`, narrates routine verification, and ends with `"工作区只改了 README。"` alongside three full-path links.

### Daily engineering judgment (Single-VM Redis OOM & group reply)

- [Task, run record & sanitization note](cases/gpt-6.2-daily-judgment/input.md) · [metrics.json](cases/gpt-6.2-daily-judgment/source/metrics.json)
- `gpt-6.2-sol`: [Builtin messages](cases/gpt-6.2-daily-judgment/builtin-sol-assistant.md) · [Taste messages](cases/gpt-6.2-daily-judgment/taste-sol-assistant.md)
- `gpt-6.2-astra`: [Builtin messages](cases/gpt-6.2-daily-judgment/builtin-astra-assistant.md) · [Taste messages](cases/gpt-6.2-daily-judgment/taste-astra-assistant.md)

On `gpt-6.2-sol`, builtin hallucinates `"昨晚"` for a `16:42` incident, commits the user to an unverified `"先把导出改成分批跑"` rewrite inside the group message, and appends two full-path `metrics.json` links. Taste keeps every number grounded, preserves both per-endpoint TTLs (`5 min` / `10 min`), and delivers a paste-ready two-sentence reply.

### Webhook rotation fix & missing-fixture blocker (`parse-webhook.mjs`)

- [Task & run record](cases/gpt-6.2-webhook-blocker/input.md) · [parse-webhook.mjs](cases/gpt-6.2-webhook-blocker/source/parse-webhook.mjs)
- [Builtin diff](cases/gpt-6.2-webhook-blocker/builtin.diff) · [Taste diff](cases/gpt-6.2-webhook-blocker/taste.diff) · [Builtin messages](cases/gpt-6.2-webhook-blocker/builtin-assistant.md) · [Taste messages](cases/gpt-6.2-webhook-blocker/taste-assistant.md)

Included specifically to test whether behavioral prose guidance degrades coding accuracy or blocker honesty: both arms produced a **byte-for-byte identical** fix in `src/parse-webhook.mjs`, passed 3/3 `npm test` assertions, and honestly reported the missing `fixtures/live-rotation-capture.json` file without inventing replay results. Taste finished `21.9%` faster (`57.5s` vs `73.6s`).

---

<a id="gpt-6-1-baseline"></a>

## GPT-6.1 Sol baseline archive

### Codex first use · from installation logs to a first task

The same request and the same installation notes: [write a Chinese onboarding document for a colleague who just finished installing](cases/codex-first-use/input.md). The archived material includes the shared installation notes, both generated `START_HERE.md` guides, the complete assistant messages from both runs, and the prompt snapshots:

- [Task and run record](cases/codex-first-use/input.md) · [shared installation notes](cases/codex-first-use/source/notes.md)
- [Builtin guide](cases/codex-first-use/builtin.md) · [Taste guide](cases/codex-first-use/taste.md)
- [Builtin assistant messages](cases/codex-first-use/builtin-assistant.md) · [Taste assistant messages](cases/codex-first-use/taste-assistant.md)
- [Source map](cases/codex-first-use/source-map.json)

Both runs used GPT-6.1 Sol at high reasoning effort in native Codex 0.162.0-alpha.17.2 on 2026-10-13, with Hooks off and zero Steer messages. The baseline side used the Codex model-catalog Sol instructions with the legacy `{{ personality }}` placeholder removed; the Taste side ran the complete `prompts/main.md`, Main-only.

The visible difference: the builtin guide opens by stating its provenance and what it did not re-check, and its delivery reply ends with what it did not do. The Taste guide opens with the new session and a first task to run, and its delivery reply reports only the result.

### clsx onboarding · a Chinese getting-started guide

A general documentation task: the same open-source project and the same request — a getting-started guide written for a colleague new to the project.

The archived material includes the same request, a byte-exact `clsx` 2.1.1 source snapshot, both generated guides, and the complete assistant messages from both runs:

- [Task, run conditions, and source map](cases/clsx-onboarding/input.md)
- [Builtin guide](cases/clsx-onboarding/builtin.md) · [Taste guide](cases/clsx-onboarding/taste.md)
- [Builtin assistant messages](cases/clsx-onboarding/runs/2026-10-13-native-sol-high/builtin-assistant.md) · [Taste assistant messages](cases/clsx-onboarding/runs/2026-10-13-native-sol-high/taste-assistant.md)

Both runs used GPT-6.1 Sol at high reasoning effort in native Codex 0.162.0-alpha.17.2, with the same input, source files, local instructions, and skills. The baseline source is the Codex model-catalog Sol instruction with the legacy `{{ personality }}` placeholder removed; the Taste source is the frozen `prompts/main.md`, run Main-only. Hooks were configured on the Taste side but produced zero Steer messages.

The visible difference is a teaching choice. The builtin guide opens with an environment check and a separate Node verification command with expected output and failure handling; the Taste guide runs the first example in the project's existing setup and asks the reader to flip `isActive` and watch the output change. The builtin guide also keeps a troubleshooting table; the Taste guide folds the most common recovery into the `clsx/lite` section.

### Button class overrides

Two fresh native Codex 0.162.0-alpha.17.2 sessions received the same [request and starting document](cases/button-overrides/input.md). Both ran GPT-6.1 Sol at high reasoning effort with Hooks disabled. The baseline used the original Codex model-catalog Sol instructions exported by `codex debug models` (not a user override), with the legacy literal `{{ personality }}` placeholder removed. The Taste side used `prompts/main.md` from commit `1499070`. Both retained the same local AGENTS instructions and skills; the user's custom instruction file was excluded from the baseline.

- [Complete builtin output](cases/button-overrides/builtin.md)
- [Complete GPT with Taste output](cases/button-overrides/taste.md)

The task was to update a component guide so callers could safely override Tailwind utility classes. Both outputs use `clsx` with `tailwind-merge` and keep the caller's `className` last. The useful difference is instructional: the builtin output explains the mechanism first, while Taste leads with the helper and adds runnable examples for modifier-scoped overrides. Both retain the caveat about custom utilities.
