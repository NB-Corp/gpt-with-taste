# Cursor

Add GPT with Taste to Cursor as an always-applied `.mdc` rule plus a `taste-worker` subagent, without touching your other Cursor rules, agents, models, or MCP servers.

Cursor rules inside `.cursor/rules/` must use the `.mdc` extension with YAML frontmatter (`alwaysApply: true`). Plain `.md` files in `.cursor/rules/` are ignored by Cursor's rules loader.

## Option 1: Import directly from GitHub (Cursor 3.x Plugin)

This repository includes `.cursor-plugin/plugin.json` and `.cursor-plugin/marketplace.json` pointing to `dist/cursor/rules` and `dist/cursor/agents`.

In Cursor, open **Customize → From GitHub Repository** and enter:

```text
NB-Corp/gpt-with-taste
```

## Option 2: Install locally or per-project with the managed CLI

Requires Node.js 22+. From this checkout, build the Cursor artifacts if you edited `recipe/`:

```sh
node scripts/build.mjs --target cursor
```

### User home (Editor and Self-Hosted Workers)

```sh
node scripts/install-cursor.mjs --dry-run
node scripts/install-cursor.mjs
```

This writes only two files under `$CURSOR_HOME` (default `~/.cursor`):

- `rules/gpt-with-taste.mdc` — complete **Main** behavior with `alwaysApply: true`
- `agents/taste-worker.md` — complete **Sub** behavior for bounded delegated work

All other files in `~/.cursor/rules/` and `~/.cursor/agents/` are preserved untouched.

### Project repository (required for Cursor Cloud Agents)

Hosted Cursor Cloud Agents do not read local `~/.cursor/` directories. To apply GPT with Taste in Cloud Agents or share it through Git, install into a repository's `.cursor/` folder:

```sh
node scripts/install-cursor.mjs --project /path/to/your-repo
```

This writes `<repo>/.cursor/rules/gpt-with-taste.mdc` and `<repo>/.cursor/agents/taste-worker.md`. Commit those two files if you want Cloud Agents and teammates to inherit them.

## Option 3: Copy into Cursor cloud-synced User Rules

If you prefer Cursor's account-synced **Customize → Rules → User Rules** text box (which is not writable from local files), paste the exact contents of:

```text
dist/cursor/user-rules.md
```

Do not enable both a pasted User Rule and `rules/gpt-with-taste.mdc` at the same time, or Cursor will inject the full Main prompt twice.

## Check, update, or remove

```sh
node scripts/install-cursor.mjs --check
node scripts/install-cursor.mjs --restore --dry-run
node scripts/install-cursor.mjs --restore
```

Pass `--home /path/to/.cursor` or `--project /path/to/your-repo` to target a specific installation. The recovery receipt lives in `.gpt-with-taste/cursor-receipt.json` inside this checkout and detects manual edits before overwriting or restoring. If a target path already holds an unmanaged file, pass `--replace-managed` to back it up in the receipt and replace it cleanly.

## What this target includes

| Artifact | Consumer | Contents |
| --- | --- | --- |
| `rules/gpt-with-taste.mdc` | Main Cursor Agent sessions | Frontmatter (`alwaysApply: true`) + complete Main |
| `agents/taste-worker.md` | Delegated `taste-worker` subagent | Frontmatter (`name`, `description`) + complete Sub |
| `user-rules.md` | Manual copy into Customize → Rules | Complete Main (no frontmatter) |
| `.cursor-plugin/plugin.json` | Cursor 3.x plugin loader | Package metadata pointing to `./rules` and `./agents` |

Per-turn Cursor hooks (`beforeSubmitPrompt`) are omitted in v2.0 pending a stable upstream stdout context-injection schema.
