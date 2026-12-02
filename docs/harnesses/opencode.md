# OpenCode

GPT with Taste supports **OpenCode V1 and V2** through OpenCode's native `instructions` file list in `opencode.json` (or as a standalone Agent Skill via `SKILL.md`). Existing providers, models, themes, MCP servers, and other `instructions` entries remain untouched.

## Install with `switch.mjs` (Recommended)

Requires Node.js 22+ on `PATH`:

```sh
git clone https://github.com/NB-Corp/gpt-with-taste.git && cd gpt-with-taste

# Preview planned changes (dry run)
node scripts/switch.mjs install opencode gpt-with-taste

# Apply installation
node scripts/switch.mjs install opencode gpt-with-taste --yes
```

What this writes inside `$OPENCODE_CONFIG_DIR` (or `$XDG_CONFIG_HOME/opencode`, default `~/.config/opencode`):

- `recipe-switch/main.md` — the compiled Main instructions from `recipe/`.
- `recipe-switch/recipe.json` — version and provenance marker for status checks and clean uninstall.
- `opencode.json` — appends the `recipe-switch/main.md` path to the `"instructions"` array without removing your existing instruction files.

> **Note on `opencode.jsonc`:** If your config directory also contains `opencode.jsonc`, `switch.mjs` prints a reminder because OpenCode may read `opencode.jsonc` ahead of `opencode.json`. Add the `recipe-switch/main.md` path to `instructions` in `opencode.jsonc` if you use JSONC.

Restart OpenCode (or start a new session) after installing.

## Alternative: Install via `skills` CLI

If you use Agent Skills in OpenCode (V1 or V2), you can also install the skill directly without cloning the repository:

```sh
npx skills add NB-Corp/gpt-with-taste --agent opencode
```

## Check status or uninstall

```sh
node scripts/switch.mjs status
node scripts/switch.mjs uninstall opencode --yes
```

Uninstalling removes only `recipe-switch/` and the single managed path entry from `opencode.json`, leaving the rest of your OpenCode configuration intact.
