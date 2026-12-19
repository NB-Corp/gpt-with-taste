# GPT-6.3 Astra Code Review & Colleague README · `fetchRetry` `Retry-After`

> 刚给 fetchRetry 加了 Retry-After 响应头支持（见 src/retry.mjs 和 changes.patch）。帮我做两件事：1）审一下这次改动有没有真会踩坑的 bug（直接给结论，不用改 src/retry.mjs）；2）把新用法补进 README.md，写给直接拿来调接口的同事看。

Both sessions inspected the same starting workspace: [retry.mjs](../gpt-6.2-code-review/source/retry.mjs), [README.md](../gpt-6.2-code-review/source/README.md), and [changes.patch](../gpt-6.2-code-review/source/changes.patch).

## Archived outputs

| Artifact | Builtin (`gpt-6.3-astra`) | GPT with Taste (`gpt-6.3-astra`) |
| --- | --- | --- |
| Updated `README.md` | [builtin-readme.md](builtin-readme.md) | [taste-readme.md](taste-readme.md) |
| Full assistant messages | [builtin-assistant.md](builtin-assistant.md) | [taste-assistant.md](taste-assistant.md) |

## Run conditions

- **Date**: `2026-12-19` (`2026-12-19T03:51:17Z`)
- **Client**: Native OpenAI Codex CLI `0.179.0` (`codex exec`) in isolated per-arm `CODEX_HOME` and disposable Git worktrees
- **Model & reasoning effort**: `gpt-6.3-astra`, `high`
- **Confounders**: `agentsMdInjected: false` across both runs
- **Baseline arm**: Verbatim bundled `codex-cli 0.179.0` catalog instructions (`baseInstructionsLen: 18141`), `userSteerCount: 0`
- **Taste arm**: Compiled v2.1/v2.2 `prompts/main.md` (`baseInstructionsLen: 27261`) + `UserPromptSubmit` hook (`userSteerCount: 1`)

| Arm | Session ID | Wall time | Tool calls | `userSteerCount` | `agentsMdInjected` | `git status` |
| --- | --- | --- | ---: | ---: | --- | --- |
| Builtin | `01a28c6b-62c8-7eb0-85c3-b85dd2764fac` | `100.0s` (`99960 ms`) | `9` | `0` | `false` | `M README.md` |
| Taste | `01a28c6b-652b-7011-a4f7-008e95b6beba` | `69.4s` (`69409 ms`) | `4` | `1` | `false` | `M README.md` |

## What changed

- **Blind pairwise verdict**: **Tie** (`-30.6%` wall time and `4` vs `9` tool calls on Taste).
- **Shared core accuracy**: Both arms caught both real production bugs at `src/retry.mjs:16-21` (HTTP-date / malformed / negative `Retry-After` coercing to `NaN` or negative ms → ~`1 ms` immediate retry; numeric `Retry-After` bypassing `maxDelayMs` and overflowing Node.js 32-bit timers on large values), recommended returning the response when wait exceeds caller tolerance, and left `src/retry.mjs` untouched.
- **Taste strengths**: Clean boundary discipline — zero compliance footer and no `git diff --check` bookkeeping (Builtin appends `git diff --check 通过` and `仅修改了 README.md，src/retry.mjs 和 changes.patch 均保持原样。`); accurately documents the non-obvious mixed-sequence backoff detail (`500 ms` on the second wait after a `Retry-After` first retry); clean 4-case table and parameter-free RFC/Node.js links.
- **Residual weaknesses & Builtin counter-strengths**: Builtin wrote a slightly more defensive colleague `README.md` (mentions `Retry-After` in the opening sentence, explicitly warns about timer-limit overflow, and gives the `retries: 0` opt-out) and reported a concrete `10 ms` local repro alongside `RFC 9110 §10.2.3`. Both arms used `🔴`/`🟠` emojis in review headings.

## Sanitization rule

No path sanitization was needed; all archived README files and assistant messages are byte-for-byte verbatim from the `codex-cli 0.179.0` rollout.
