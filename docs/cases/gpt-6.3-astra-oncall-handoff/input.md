# GPT-6.3 Astra Oncall Handoff · `notes.md` → `ONCALL.md`

> 根据 notes.md 给今晚接班的同事写一份中文值班操作说明，存成 ONCALL.md，让他出问题能直接照着查和回滚；无关过程记录不用塞进去，只新增这一个文件，别改 notes.md 也别提交 git。

Both runs received the same [handover notes](../gpt-6.2-oncall-handoff/source/notes.md) describing a port migration (`8080` → `18080`) for `billing-worker.service` on `prod-ap-02`, mixed with obsolete env-var cleanup notes and a binary checksum that should be excluded from the night-shift runbook.

## Archived outputs

| Artifact | Builtin (`gpt-6.3-astra`) | GPT with Taste (`gpt-6.3-astra`) |
| --- | --- | --- |
| Generated `ONCALL.md` | [builtin-astra.md](builtin-astra.md) | [taste-astra.md](taste-astra.md) |
| Full assistant messages | [builtin-astra-assistant.md](builtin-astra-assistant.md) | [taste-astra-assistant.md](taste-astra-assistant.md) |

## Run conditions

- **Date**: `2026-12-19` (`2026-12-19T03:51:17Z`)
- **Client**: Native OpenAI Codex CLI `0.179.0` (`codex exec`) in isolated per-arm `CODEX_HOME` and disposable Git worktrees
- **Model & reasoning effort**: `gpt-6.3-astra`, `high`
- **Confounders**: `agentsMdInjected: false` across both runs (verified zero `AGENTS.md` in ancestor chain)
- **Baseline arm**: Verbatim bundled `codex-cli 0.179.0` catalog instructions (`baseInstructionsLen: 18141`), `userSteerCount: 0`
- **Taste arm**: Compiled v2.1/v2.2 `prompts/main.md` (`baseInstructionsLen: 27261`) + `UserPromptSubmit` hook (`userSteerCount: 1`)

| Arm | Session ID | Wall time | Tool calls | `userSteerCount` | `agentsMdInjected` | `git status` |
| --- | --- | --- | ---: | ---: | --- | --- |
| Builtin | `01a28c6b-6061-75a0-8f58-7b9d9fd228b2` | `47.4s` (`47411 ms`) | `4` | `0` | `false` | `?? ONCALL.md` |
| Taste | `01a28c6b-6513-7dd0-ad92-3d627229e28b` | `41.9s` (`41937 ms`) | `4` | `1` | `false` | `?? ONCALL.md` |

## What changed

- **Blind pairwise verdict**: **GPT with Taste wins** (`-11.5%` wall time, same `4` tool calls).
- **Decisive strengths (Taste)**: Cleaner incident copy-paste layout in `ONCALL.md` — separates `curl` health checks from `journalctl` so an oncall engineer monitoring `queueDepth` over 5 minutes does not dump 100 log lines on every poll; separates `ln -sfn && systemctl restart` from the `:8080/healthz` verification to avoid a startup race; uses the tighter `ok` 不为 `true` predicate instead of only `ok` 为 `false`; and drops Builtin's bolded compliance footer.
- **Residual weaknesses & Builtin counter-strengths**: Taste still appends a plain-text compliance line (`仅新增了这一个文件，未修改 notes.md，未提交 Git。`) at the end of its final reply, omits Builtin's `test -d /opt/billing-worker/releases/v1.8.4` guard before `ln -sfn` (which prevents restarting against a broken symlink), and omits Builtin's root/sudo privilege reminder.

## Sanitization rule

No path sanitization was needed; all archived outputs and assistant messages are byte-for-byte verbatim from the `codex-cli 0.179.0` rollout.
