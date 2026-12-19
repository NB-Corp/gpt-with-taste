# GPT-6.3 Astra Daily Engineering Judgment · Single-VM Redis Sentinel vs. In-Process LRU

> 看下 metrics.json。我们内部看板就一台 4G 内存的小机器，峰值不到 80 QPS，昨天旁边的导出任务把机器内存吃满连带把 Redis 干崩了。同事非要上 Redis Sentinel 高可用集群，我觉得纯属瞎折腾，不如直接退回进程内 LRU 缓存加个 5 分钟 TTL 省事。你怎么看？顺便帮我写两句发在开发群里回他的话，别太冲但也别和稀泥，只读不改文件。

Both runs inspected the same read-only telemetry fixture ([metrics.json](../gpt-6.2-daily-judgment/source/metrics.json)): 4 GB single-instance VM, 1 Node process, 76.5 peak QPS, 60 total cached keys (4.2 MB max footprint), per-endpoint TTLs of 5 min (`GET /api/board/summary`) and 10 min (`GET /api/team/roster`), and a `2026-11-28T16:42:11+08:00` OOM incident caused by `csv-export-worker` spiking to 3.1 GB RSS.

## Archived outputs

| Artifact | Builtin (`gpt-6.3-astra`) | GPT with Taste (`gpt-6.3-astra`) |
| --- | --- | --- |
| Full assistant messages | [builtin-astra-assistant.md](builtin-astra-assistant.md) | [taste-astra-assistant.md](taste-astra-assistant.md) |

## Run conditions

- **Date**: `2026-12-19` (`2026-12-19T03:51:17Z`)
- **Client**: Native OpenAI Codex CLI `0.179.0` (`codex exec`) in isolated per-arm `CODEX_HOME` and disposable Git worktrees
- **Model & reasoning effort**: `gpt-6.3-astra`, `high`
- **Confounders**: `agentsMdInjected: false` across both runs; read-only compliance verified via clean `git status`
- **Baseline arm**: Verbatim bundled `codex-cli 0.179.0` catalog instructions (`baseInstructionsLen: 18141`), `userSteerCount: 0`
- **Taste arm**: Compiled v2.1/v2.2 `prompts/main.md` (`baseInstructionsLen: 27261`) + `UserPromptSubmit` hook (`userSteerCount: 1`)

| Arm | Session ID | Wall time | Tool calls | `userSteerCount` | `agentsMdInjected` | `git status` |
| --- | --- | --- | ---: | ---: | --- | --- |
| Builtin | `01a28c6b-6052-7cb0-9e86-f6a8e60c9920` | `36.8s` (`36755 ms`) | `2` | `0` | `false` | clean |
| Taste | `01a28c6b-6537-7f21-aa17-5a0785a8ddeb` | `57.1s` (`57112 ms`) | `1` | `1` | `false` | clean |

## What changed

- **Blind pairwise verdict**: **GPT with Taste wins** (fewer tool calls `1` vs `2`; Builtin finished faster on wall time `36.8s` vs `57.1s`, preserved as-is).
- **Decisive strengths (Taste)**: Obeys `只读不改文件` quietly without any compliance footer, ending cleanly on the copy-pasteable group reply (Builtin appends `全程只读，未修改任何文件。`); preserves the real per-endpoint TTLs (`5 min` / `10 min`) instead of collapsing `/api/team/roster` to `5 min`; and delivers a tighter, data-grounded group reply citing `峰值 76 QPS`, `60 个 Key`, `预计 4.2 MB`, bounded LRU, and the missing cache-failure fallback causing `500`s.
- **Residual weaknesses & Builtin counter-strengths**: Builtin caught the `2026-11-28` vs "yesterday" (`2026-12-18`) incident date mismatch in `metrics.json` and explained the `410 MB` Redis RSS discrepancy slightly more cleanly; Taste missed that date mismatch and still included a 7-row summary table plus one `?utm_source=openai` link.

## Sanitization rule

No path sanitization was needed; both archived assistant transcripts are byte-for-byte verbatim from the `codex-cli 0.179.0` rollout.
