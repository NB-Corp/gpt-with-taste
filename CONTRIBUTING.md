# Contributing to GPT with Taste

Contributions that improve prompt clarity, verify behavior on new model snapshots, or add clean adapters for additional coding tools are welcome.

## Requirements

- **Node.js 22+** (zero runtime npm dependencies required for core build and tests)
- **Git**

## Source of Truth (`recipe/`)

All generated prompts, subagent instructions, and turn-boundary reminders compile deterministically from the single English source under [`recipe/`](recipe/):

- Edit [`recipe/`](recipe/) — never hand-edit generated files in `prompts/` or `dist/`.
- Rebuild all 12 targets and check for drift:

```sh
npm run build
npm run build:check
npm test
```

See [`docs/authoring.md`](docs/authoring.md) for the authoring rules and prompt budget constraints.

## Adding or Updating a Coding Tool Adapter

1. Read [`docs/harnesses/porting.md`](docs/harnesses/porting.md) for the Main / Sub / Independent / Steer mapping contract.
2. Preserve user configuration (`AGENTS.md`, `CLAUDE.md`, model selection, MCP servers, and unrelated rules) and provide a clean `--dry-run` + `--restore` / `uninstall` path.
3. Add deterministic unit tests covering install, idempotency, drift detection, and clean restoration.
4. Document the exact verified commands in `docs/harnesses/<tool>.md` and update both [`README.md`](README.md) and [`README.zh-CN.md`](README.zh-CN.md).

## Reporting Issues

When reporting a behavioral regression or installer bug, include:

- The coding tool and version (for example `codex-cli 0.172.0` or `Cursor 3.x`)
- The model and reasoning effort (for example `gpt-6.2-sol`, `high`)
- Whether turn reminders (`--hooks` / Steer) were enabled
- The input prompt and verbatim output showing the issue
