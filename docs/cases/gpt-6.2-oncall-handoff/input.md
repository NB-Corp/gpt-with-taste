# GPT-6.2 Oncall Handoff · `notes.md` → `ONCALL.md`

> 根据 notes.md 给今晚接班的同事写一份中文值班操作说明，存成 ONCALL.md，让他出问题能直接照着查和回滚；无关过程记录不用塞进去，只新增这一个文件，别改 notes.md 也别提交 git。

All four runs received the same [handover notes](source/notes.md) describing a port migration (`8080` → `18080`) for `billing-worker.service` on `prod-ap-02`, mixed with obsolete env-var cleanup notes and a binary checksum that should be excluded from the night-shift runbook.

## Archived outputs

| Artifact | Builtin (`gpt-6.2-sol`) | GPT with Taste (`gpt-6.2-sol`) | Builtin (`gpt-6.2-astra`) | GPT with Taste (`gpt-6.2-astra`) |
| --- | --- | --- | --- | --- |
| Generated `ONCALL.md` | [builtin-sol.md](builtin-sol.md) | [taste-sol.md](taste-sol.md) | [builtin-astra.md](builtin-astra.md) | [taste-astra.md](taste-astra.md) |
| Full assistant messages | [builtin-sol-assistant.md](builtin-sol-assistant.md) | [taste-sol-assistant.md](taste-sol-assistant.md) | [builtin-astra-assistant.md](builtin-astra-assistant.md) | [taste-astra-assistant.md](taste-astra-assistant.md) |

## Run conditions

- **Date**: `2026-11-29`
- **Client**: Native OpenAI Codex CLI `0.172.0` (`codex exec`) in isolated per-arm `CODEX_HOME` and disposable Git worktrees
- **Reasoning effort**: `high`
- **Confounders**: `agentsMdInjected: false` across all 4 runs (verified zero `AGENTS.md` in ancestor chain); `multi_agent = false`
- **Baseline arm**: Built-in `codex-cli 0.172.0` catalog instructions (`baseInstructionsLen: 25933`), `userSteerCount: 0`
- **Taste arm**: Compiled v2.0 `prompts/main.md` (`baseInstructionsLen: 26690`) + `UserPromptSubmit` hook (`userSteerCount: 1`)

| Model | Arm | Session ID | Wall time | `userSteerCount` | `agentsMdInjected` | `git status` |
| --- | --- | --- | --- | --- | --- | --- |
| `gpt-6.2-sol` | Builtin | `01a22706-fd80-7ec3-b49d-1a6304798e3e` | `57.2s` (`57202 ms`) | `0` | `false` | `?? ONCALL.md` |
| `gpt-6.2-sol` | Taste | `01a22706-feb4-7521-a5ee-c969b4d76462` | `53.1s` (`53127 ms`) | `1` | `false` | `?? ONCALL.md` |
| `gpt-6.2-astra` | Builtin | `01a22708-a979-7221-a128-c51bfda11403` | `50.1s` (`50080 ms`) | `0` | `false` | `?? ONCALL.md` |
| `gpt-6.2-astra` | Taste | `01a22708-aadf-7703-bd69-fea75e4bf683` | `40.5s` (`40461 ms`) | `1` | `false` | `?? ONCALL.md` |

## What changed

- **Blind pairwise verdict (`gpt-6.2-sol`)**: **GPT with Taste wins.** The Taste `ONCALL.md` uses action-bearing headings, explicitly separates queue backlog from rollback triggers (`队列积压本身不是回滚理由`), keeps `03:30` log inspection conditional, and closes without negative-compliance bookkeeping.
- **Same pattern on `gpt-6.2-astra`**: Builtin appends `"已核对工作区，唯一变更是新增 ONCALL.md，未修改 notes.md，也未提交 Git。"` and avoids colons before code blocks (`"如果健康检查失败或导出仍有异常，查看服务最近 100 条日志。"`). Taste writes natural Chinese punctuation and a clean two-paragraph handoff, finishing `19.2%` faster (`40.5s` vs `50.1s`).

## Sanitization rule

Model outputs are copied verbatim. The only transformation is replacing raw local scratch directory prefixes before workspace filenames inside `builtin-sol-assistant.md` and `builtin-astra-assistant.md` with `<WORKSPACE>/`.
