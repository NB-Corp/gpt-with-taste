# Grok Build

Add GPT with Taste to Grok Build (`xai-org/grok-build`) through its native rules directory (`$GROK_HOME/rules/*.md`) and optional subagent persona (`~/.grok/personas/`).

Grok Build loads every `*.md` file inside `$GROK_HOME/rules/` (default `~/.grok/rules/`) globally, plus trusted `<repo>/.grok/rules/*.md` files and standard `AGENTS.md` / `CLAUDE.md` root files per project.

## Option 1: Install with the bundled switcher (recommended)

Preview first, then apply:

```sh
node scripts/switch.mjs install grok gpt-with-taste
node scripts/switch.mjs install grok gpt-with-taste --yes
```

This writes `$GROK_HOME/rules/recipe-switch.md` with the complete **Main** recipe (respecting `--with` / `--without research`). Switch, roll back, or uninstall at any time:

```sh
node scripts/switch.mjs status
node scripts/switch.mjs rollback grok --yes
node scripts/switch.mjs uninstall grok --yes
```

## Option 2: Use the compiled `dist/grok/` artifacts directly

From this checkout:

```sh
node scripts/build.mjs --target grok
```

This builds:

- `dist/grok/rules/gpt-with-taste.md` — complete **Main** behavior with zero metadata comments
- `dist/grok/personas/taste-worker.toml` — subagent persona referencing `sub.md`
- `dist/grok/personas/sub.md` — complete **Sub** behavior

Copy `rules/gpt-with-taste.md` into `~/.grok/rules/` (or `<repo>/.grok/rules/`, then trust the project with `/hooks-trust` or `--trust`). To add the subagent persona, copy both `personas/taste-worker.toml` and `personas/sub.md` into `~/.grok/personas/` (or `<repo>/.grok/personas/`).

Choose **either** Option 1 (`rules/recipe-switch.md`) **or** Option 2 (`rules/gpt-with-taste.md`) in the same rules directory—Grok Build loads every `*.md` file in `rules/`, so keeping both loads the Main recipe twice.

## Coexistence with Cursor and Claude Code rules

Grok Build's compatibility loader scans `~/.claude/rules/*.md` (`compat.claude.rules`) and `~/.cursor/rules/*.md` (`compat.cursor.rules`) by default:

- **Cursor coexistence is safe by default**: GPT with Taste installs Cursor rules as `~/.cursor/rules/gpt-with-taste.mdc`, while Grok Build's compatibility loader matches `*.md`, so it does not double-load the Cursor `.mdc` file.
- **Claude rules directory**: If you also place a plain `.md` copy in `~/.claude/rules/`, disable `compat.claude.rules` in `~/.grok/config.toml` (or keep only one copy) to avoid duplicate injection.

## Verify what Grok Build loaded

Run:

```sh
grok inspect
```

Confirm that only one GPT with Taste rule file appears in the global or project rules list.
