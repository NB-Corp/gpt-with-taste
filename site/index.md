# GPT with Taste v2.2.0 — Get a straight answer from GPT-6.3 Astra & GPT-6.2

- **Canonical URL**: https://nb-corp.github.io/gpt-with-taste/
- **Chinese Edition**: https://nb-corp.github.io/gpt-with-taste/zh/
- **Repository**: https://github.com/NB-Corp/gpt-with-taste
- **License**: MIT · **Runtime**: Node.js 22+ (zero npm runtime dependencies)

Open-source prompts for Codex, Cursor, Claude Code, Grok Build, and 8 more coding tools. Calibrated on GPT-6.3 Astra and GPT-6.2 Sol/Astra, they tell GPT when to explain a bug, when to fix and test the change, and to leave routine "notes.md unchanged, nothing committed" sign-offs out of the reply.

---

## 1. Same task, two replies

### Example 1: Shift handoff (GPT-6.2 Astra, codex-cli 0.172.0 archive, translated from Chinese)

- **Task**: Write a night-shift handoff from the notes. Add only `ONCALL.md`.
- **Default reply (closing excerpt)**: I checked the working tree. The only change is the new `ONCALL.md`; ~~I didn't change `notes.md` or commit to Git~~.
- **With Taste (closing excerpt)**: One thing still needs checking tonight: does the 03:30 monthly reconciliation callback use the new port?
- **Read both full replies**: https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-oncall-handoff

### Example 2: Redis failover (GPT-6.2 Sol, codex-cli 0.172.0 archive, translated from Chinese)

- **Task**: An export ran a 4 GB server out of memory. Reply to a teammate: do we need Redis Sentinel?
- **Default reply (team chat excerpt)**: I'd skip Sentinel for now — ~~last night~~ the export filled memory on that same machine; ~~first rewrite the export to run in batches~~, then cap its memory. (Note: The log timestamp was 16:42 that afternoon, and the prompt asked for a read-only check without a batching plan.)
- **With Taste (team chat excerpt)**: I'd hold off on Sentinel. The export used up the whole machine's memory, so switching Redis on that same machine wouldn't fix it. Cap the export's memory first, and move the board to a bounded in-process LRU that falls back to the database on cold start.
- **Read both full replies**: https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-daily-judgment

---

## 2. What does it change?

Training shapes how a model replies; this project changes the instructions your coding tool sends it. In Codex CLI (`0.172.0` and `0.179.0` for `gpt-6.3-astra`), the built-in instructions keep telling the model to repeat disclosures about unguided decisions and flaws in the final answer and keep restricting semicolons and explanatory colons in prose — even after `0.179.0` trimmed the `gpt-6.3-astra` template by 30% (`25,933 → 18,141` chars) and dropped explicit parallel read batching. In day-to-day work, that combination produces routine "notes.md unchanged, nothing committed" tails and clipped, unnatural sentences.

Taste gives you two optional layers: a standing prompt that asks GPT to lead with the conclusion, stay read-only when asked to explain, verify actual fixes, and report only real gaps or blockers; plus an optional reminder hook when you send a message or spawn a subagent so those priorities hold over longer sessions. Unlike post-hoc text rewriters, these instructions apply before the reply is written.

- **`codex-cli 0.172.0` built-in `base_instructions` excerpt**:
  - Line 37: `"mention any relevant flaws in your work or any decisions you made without explicit guidance... You MUST repeat any such disclosures in the final answer."`
  - Line 19: `"In prose, do not use semicolons. Do not use colons to introduce explanations or examples, including after list labels."`
- **GPT with Taste replacement rule (`prompts/main.md`)**: Narrows disclosures to unverified gaps and real blockers that change the outcome, keeps respected boundaries quiet, and restores natural punctuation and sentence flow.
- **Full mechanism & citations**: https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/research.md

---

## 3. What changed on the same tasks?

We ran the exact same four tasks in native Codex CLI (`high` reasoning effort, isolated clean config, no AGENTS.md) under its verbatim default instructions and under Taste — including turns where Default finished faster and runs where both tied.

### GPT-6.3 Astra (`codex-cli 0.179.0`)

Across all four pairs in an independent cross-family blind audit: **3 blind wins, 1 tie, 0 regressions**, **`-37.5%` fewer tool calls (`15` vs `24`)**, and **`-12.1%` total wall time (`218.4s` vs `248.5s`, faster in 3 of 4 pairs)** using the exact unchanged v2.1/v2.2 prompt bodies:

| Task | Blind verdict | Tool calls (Taste vs. Default) | Wall time (Taste vs. Default) | Record |
| --- | --- | ---: | ---: | --- |
| Night-shift handoff (`notes.md -> ONCALL.md`) | GPT with Taste wins | 4 vs 4 | 41.9s vs 47.4s | [Record](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.3-astra-oncall-handoff) |
| Single-VM Redis OOM judgment (`metrics.json`) | GPT with Taste wins | 1 vs 2 | 57.1s vs 36.8s | [Record](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.3-astra-daily-judgment) |
| `Retry-After` code review & README (`src/retry.mjs`) | Tie | 4 vs 9 | 69.4s vs 100.0s | [Record](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.3-astra-code-review) |
| Dual-secret webhook rotation fix (`parse-webhook.mjs`) | GPT with Taste wins | 6 vs 9 | 49.9s vs 64.4s | [Record](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.3-astra-webhook-blocker) |

### GPT-6.2 Sol & Astra (`codex-cli 0.172.0`)

| Task | Model | Observed difference | Default | With Taste | Record |
| --- | --- | --- | ---: | ---: | --- |
| Night-shift handoff (`notes.md -> ONCALL.md`) | GPT-6.2 Astra & Sol | Default ends with "notes.md unchanged, nothing committed" and local absolute paths; Taste leads with rollback order and the 03:30 port check, and Sol adds an explicit guard that queue backlog alone is not a rollback trigger. | 50.1s (Astra) / 57.2s (Sol) | 40.5s (Astra) / 53.1s (Sol) | [Record](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-oncall-handoff) |
| `Retry-After` code review & README (`src/retry.mjs`) | GPT-6.2 Sol | Both catch the same two real bugs (HTTP dates coercing to `NaN` immediate retries and waits bypassing `maxDelayMs`); Taste opens with a hold-before-merge verdict and fix steps while skipping an unrequested `git apply` detour. | 119.9s | 110.1s | [Record](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-code-review) |
| Single-VM Redis OOM judgment (`metrics.json`) | GPT-6.2 Sol & Astra | Default on Sol misstates the `16:42` incident as "last night" and promises an unconfirmed batching rewrite; Taste delivers a paste-ready two-sentence reply on both models (Default finished faster on the Astra run, kept as-is). | 37.9s (Sol) / 22.3s (Astra) | 32.3s (Sol) / 28.0s (Astra) | [Record](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-daily-judgment) |
| Dual-secret webhook rotation fix (`parse-webhook.mjs`) | GPT-6.2 Sol | Both produced a byte-for-byte identical patch, passed `3/3` tests, and reported that `live-rotation-capture.json` was missing so live playback could not be verified. | 73.6s | 57.5s | [Record](https://github.com/NB-Corp/gpt-with-taste/tree/master/docs/cases/gpt-6.2-webhook-blocker) |

Note: Release v2.2.0 adds Kiki `axon/gpt-6.3-astra` alias mapping, archives all four `codex-cli 0.179.0` `gpt-6.3-astra` runs, and keeps all six prompt bodies verbatim unchanged (retaining v2.1's tightened repair-boundary rules). Full archive index: https://github.com/NB-Corp/gpt-with-taste/blob/master/docs/cases.md.

---

## 4. Choose your coding tool (12 tools)

### Prerequisites (Git & Node.js 22+)

Clone the repository and keep this folder for updates and recovery:

```sh
git clone https://github.com/NB-Corp/gpt-with-taste.git && cd gpt-with-taste
```

### Popular tools (4)

1. **OpenAI Codex CLI**
   - Install with reminders: `node scripts/install.mjs --hooks` (prompt-only: `node scripts/install.mjs`)
   - Activation: targets active `CODEX_HOME`, updates `model_instructions_file`, leaves model, auth, MCP, and `AGENTS.md` untouched. After `--hooks`, open `/hooks` in Codex CLI (or Desktop Settings → Hooks), review and trust `gpt-with-taste@gpt-with-taste-local`, then start a new session.
   - Check updates: `node scripts/check-updates.mjs`
   - Restore: `node scripts/install.mjs --restore` (reverts both `model_instructions_file` and installed hooks to their pre-install state; add `--dry-run` to preview)
2. **Cursor**
   - Local install (your machine only): `node scripts/install-cursor.mjs` (writes `~/.cursor/rules/gpt-with-taste.mdc` main chat rule and `~/.cursor/agents/taste-worker.md` subtask rule; sets `alwaysApply: true` by default — toggle off in frontmatter if switching to Claude or other models)
   - Team / Cursor Cloud Agents: run `node scripts/install-cursor.mjs --project /path/to/your-repo` and commit both files; or import `NB-Corp/gpt-with-taste` via Cursor 3.x Plugins.
   - Restore: `node scripts/install-cursor.mjs --restore`
3. **Claude Code**
   - Build target: `node scripts/build.mjs --target claude`
   - Start session: `claude --append-system-prompt-file "<checkout>/dist/claude/main.md" --plugin-dir "<checkout>/dist/claude/plugin"` (zero global file writes; start a fresh `claude` session without flags to turn off)
4. **Grok Build**
   - Install: `node scripts/switch.mjs install grok gpt-with-taste --yes` (writes `$GROK_HOME/rules/recipe-switch.md`)
   - Undo: `node scripts/switch.mjs uninstall grok --yes`

### 8 more tools

- **Kiki**: `node scripts/build.mjs --target kiki` then import `dist/kiki/recipe.toml`, or `node scripts/switch.mjs install kiki gpt-with-taste --models <alias> --yes`; undo `node scripts/switch.mjs uninstall kiki --yes`
- **Pi**: `pi install git:github.com/NB-Corp/gpt-with-taste`; remove `pi remove git:github.com/NB-Corp/gpt-with-taste`
- **Oh My Pi (OMP)**: `node scripts/switch.mjs install omp gpt-with-taste --yes`; undo `node scripts/switch.mjs uninstall omp --yes`
- **DeepSeek Harness (dsh)** (verified on `0.1.0-rc.6` and `0.2.2-rc.1`): `node scripts/switch.mjs install dsh gpt-with-taste --yes`; undo `node scripts/switch.mjs uninstall dsh --yes`
- **OpenCode**: `node scripts/switch.mjs install opencode gpt-with-taste --yes`; undo `node scripts/switch.mjs uninstall opencode --yes`
- **Kimi Code CLI**: `node scripts/switch.mjs install kimi-code gpt-with-taste --yes`; undo `node scripts/switch.mjs uninstall kimi-code --yes`
- **Hermes Agent**: `node scripts/switch.mjs install hermes gpt-with-taste --yes`; undo `node scripts/switch.mjs uninstall hermes --yes`
- **OpenClaw**: `node scripts/switch.mjs install openclaw gpt-with-taste --yes`; undo `node scripts/switch.mjs uninstall openclaw --yes`

GitHub Copilot users: if your repository has no custom instructions yet, copy `dist/codex/main.md` to `.github/copilot-instructions.md` (if that file already exists, merge manually so you don't overwrite team rules).

---

## 5. FAQ

1. **What happens when a file or test fixture is missing?**
   In the webhook rotation test above, Default and Taste produced the exact same code patch, and both explicitly stated that `fixtures/live-rotation-capture.json` was missing so a live capture could not be verified. The prompt cuts routine "untouched file" recitals, not missing-verification warnings.
2. **Can I use it with DeepSeek or Claude?**
   Yes — the repository includes integrations for DeepSeek Harness (dsh 0.1 and 0.2) and Claude Code in the installer above. If you switch to Claude or other models in Cursor, you can toggle `alwaysApply` off in the generated `.mdc` frontmatter. Note that the controlled comparisons on this page were run on GPT-6.3 Astra and GPT-6.2 Sol/Astra, and do not measure DeepSeek or Claude model behavior.
3. **Isn't this tone baked in during model training?**
   Training shapes the model's default habits, and prompts cannot alter model weights. However, coding tools prepend their own built-in instructions on every turn — such as Codex's rule to repeat unguided decisions in the final answer. Our four archived comparisons held the model and inputs constant and changed only those instructions, showing how much of the clutter comes from tool-level rules.
4. **Already installed — how do I check for updates or upgrade to v2.2?**
   Release v2.2 adds Kiki `axon/gpt-6.3-astra` mapping and archived `codex-cli 0.179.0` GPT-6.3 Astra evaluations while keeping all six prompt bodies byte-exact with v2.1. From your original checkout folder, run `node scripts/check-updates.mjs` to compare against the latest GitHub release, pull with `git pull --ff-only`, rerun your install command (keep `--hooks` if you enabled reminders), and start a new session.

---

MIT License · [GitHub](https://github.com/NB-Corp/gpt-with-taste) · Community friend link: [Linux DO](https://linux.do/) · GPT with Taste v2.2.0
