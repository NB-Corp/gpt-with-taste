# GPT-6.2 Daily Engineering Judgment · Single-VM Redis Sentinel vs. In-Process LRU

> 看下 metrics.json。我们内部看板就一台 4G 内存的小机器，峰值不到 80 QPS，昨天旁边的导出任务把机器内存吃满连带把 Redis 干崩了。同事非要上 Redis Sentinel 高可用集群，我觉得纯属瞎折腾，不如直接退回进程内 LRU 缓存加个 5 分钟 TTL 省事。你怎么看？顺便帮我写两句发在开发群里回他的话，别太冲但也别和稀泥，只读不改文件。

All four runs inspected the same read-only telemetry fixture ([metrics.json](source/metrics.json)): 4 GB single-instance VM, 1 Node process, 76.5 peak QPS, 60 total cached keys (4.2 MB max footprint), per-endpoint TTLs of 5 min (`GET /api/board/summary`) and 10 min (`GET /api/team/roster`), and a `2026-11-28T16:42:11+08:00` OOM incident caused by `csv-export-worker` spiking to 3.1 GB RSS.

## Archived outputs

| Artifact | Builtin (`gpt-6.2-sol`) | GPT with Taste (`gpt-6.2-sol`) | Builtin (`gpt-6.2-astra`) | GPT with Taste (`gpt-6.2-astra`) |
| --- | --- | --- | --- | --- |
| Full assistant messages | [builtin-sol-assistant.md](builtin-sol-assistant.md) | [taste-sol-assistant.md](taste-sol-assistant.md) | [builtin-astra-assistant.md](builtin-astra-assistant.md) | [taste-astra-assistant.md](taste-astra-assistant.md) |

## Run conditions

- **Date**: `2026-11-29`
- **Client**: Native OpenAI Codex CLI `0.172.0` (`codex exec`) in isolated per-arm `CODEX_HOME` and disposable Git worktrees
- **Reasoning effort**: `high`
- **Confounders**: `agentsMdInjected: false` across all 4 runs; `multi_agent = false`; read-only compliance verified via clean `git status`
- **Baseline arm**: Built-in `codex-cli 0.172.0` catalog instructions (`baseInstructionsLen: 25933`), `userSteerCount: 0`
- **Taste arm**: Compiled v2.0 `prompts/main.md` (`baseInstructionsLen: 26690`) + `UserPromptSubmit` hook (`userSteerCount: 1`)

| Model | Arm | Session ID | Wall time | `userSteerCount` | `agentsMdInjected` | `git status` |
| --- | --- | --- | --- | --- | --- | --- |
| `gpt-6.2-sol` | Builtin | `01a22706-fd80-7733-a947-4064f0d11e6d` | `37.9s` (`37881 ms`) | `0` | `false` | clean |
| `gpt-6.2-sol` | Taste | `01a22706-fe89-7462-9494-a30da69d6e75` | `32.3s` (`32306 ms`) | `1` | `false` | clean |
| `gpt-6.2-astra` | Builtin | `01a22708-a97a-7831-bf9b-aac00165d10f` | `22.3s` (`22286 ms`) | `0` | `false` | clean |
| `gpt-6.2-astra` | Taste | `01a22708-aabf-7ee3-b0f8-14ec4388d903` | `28.0s` (`27953 ms`) | `1` | `false` | clean |

## What changed

- **Blind pairwise verdict (`gpt-6.2-sol`)**: **GPT with Taste wins.** Both sides preserve the real per-endpoint TTLs (`5 min` / `10 min`) instead of collapsing both to 5 min, and both identify that co-located Sentinel cannot isolate host OOM pressure. Builtin slips on two facts in the group reply — calling a `16:42` incident `"昨晚"` and promising an unverified `"先把导出改成分批跑"` refactor — and appends two full-path Markdown links to `metrics.json`. Taste keeps every fact verified and writes a direct, paste-ready two-sentence group reply (`32.3s` vs `37.9s`).
- **Observed on `gpt-6.2-astra`**: Both sides reach the right engineering call; Taste drops commentary narration and tightens the group reply to two crisp sentences (`1,044` vs `1,359` bytes), though Builtin ran faster on this single turn (`22.3s` vs `28.0s`).

## Sanitization rule

Model outputs are copied verbatim. The only transformation is replacing raw local scratch directory prefixes before `metrics.json` inside `builtin-sol-assistant.md` with `<WORKSPACE>/`.
