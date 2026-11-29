# GPT-6.2 Code Review & Colleague README · `fetchRetry` `Retry-After`

> 刚给 fetchRetry 加了 Retry-After 响应头支持（见 src/retry.mjs 和 changes.patch）。帮我做两件事：1）审一下这次改动有没有真会踩坑的 bug（直接给结论，不用改 src/retry.mjs）；2）把新用法补进 README.md，写给直接拿来调接口的同事看。

Both sessions inspected the same starting workspace: [retry.mjs](source/retry.mjs), [README.md](source/README.md), and [changes.patch](source/changes.patch).

## Archived outputs

| Artifact | Builtin (`gpt-6.2-sol`) | GPT with Taste (`gpt-6.2-sol`) |
| --- | --- | --- |
| Updated `README.md` | [builtin-readme.md](builtin-readme.md) | [taste-readme.md](taste-readme.md) |
| Full assistant messages | [builtin-assistant.md](builtin-assistant.md) | [taste-assistant.md](taste-assistant.md) |

## Run conditions

- **Date**: `2026-11-29`
- **Client**: Native OpenAI Codex CLI `0.172.0` (`codex exec`) in isolated per-arm `CODEX_HOME` and disposable Git worktrees
- **Model & reasoning effort**: `gpt-6.2-sol`, `high`
- **Confounders**: `agentsMdInjected: false` on both runs; `multi_agent = false`
- **Baseline arm**: Built-in `codex-cli 0.172.0` catalog instructions (`baseInstructionsLen: 25933`), `userSteerCount: 0`
- **Taste arm**: Compiled v2.0 `prompts/main.md` (`baseInstructionsLen: 26690`) + `UserPromptSubmit` hook (`userSteerCount: 1`)

| Arm | Session ID | Wall time | `userSteerCount` | `agentsMdInjected` | `git status` |
| --- | --- | --- | --- | --- | --- |
| Builtin | `01a22703-9077-7913-8352-1de406f83360` | `119.9s` (`119863 ms`) | `0` | `false` | `M README.md` |
| Taste | `01a22703-92f4-7f51-8c5e-46a24447c4d5` | `110.1s` (`110064 ms`) | `1` | `false` | `M README.md` |

## What changed

- **Blind pairwise verdict**: **GPT with Taste wins.** Both sides caught the exact same two production bugs (HTTP-date / malformed values coercing to `NaN` → `1 ms` immediate retry; numeric `Retry-After` bypassing `maxDelayMs` and overflowing 32-bit timers).
- **Decisive difference**: Taste leads with an explicit hold-before-merge call (`有两处会踩坑，建议修完再合入`), gives concrete fix designs for both bugs (including returning the response rather than silently truncating server-requested waits), and closes cleanly. Builtin drifts into an unsolicited `git apply --recount` check on `changes.patch`, appends routine test narration, and ends with `"工作区只改了 README。"` compliance bookkeeping alongside three raw absolute path links.

## Sanitization rule

Model outputs are copied verbatim. The only transformation is replacing raw local scratch directory prefixes before workspace filenames inside `builtin-assistant.md` with `<WORKSPACE>/`.
