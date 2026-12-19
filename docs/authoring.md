# Change the recipe once

Edit `recipe/recipe.toml` and its Markdown authors, then build. Harnesses share six instruction slots through their native prompt and event interfaces. Users can toggle the recipe's options; a compatibility package can select a focused author override.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
```

The build runs locally. Generated files are committed, so people installing from a clone can use the existing Codex installer without building first.

## Where to edit

`recipe/recipe.toml` is the Kiki-native package and behavior source. It declares the common Sub branch, Main with user and agent/task steering, and Independent with steering off. Its text slots read these English authors:

- `main.md`: judgment, execution, collaboration, and final delivery.
- `sub.md`: complete scoped work within the parent's role contract.
- `independent.md`: neutral work principles for a host without a parent controller.
- `user-steer.md`: reconnect incoming user input to the ongoing assignment.
- `sub-steer.md`: continue the delegated scope and resolve ordinary local work.
- `agent-steer.md`: consume collaborator evidence, decide, and route useful increments.

Edit a source where its responsibility lives. Keep revisions integrated into the existing paragraph, then read the complete affected instruction. Research stays conditional; ordinary development does not acquire a mandatory scientific workflow. Reply language follows the user, while project artifacts follow their own conventions.

`adapters/` owns harness-specific loading, identity, message events, and packaging. `dist/` contains generated artifacts. The old `prompts/` paths are generated Codex compatibility exports, so the installer and optional plugin retain their existing entry points.

Identity and version come from `recipe/recipe.toml`. `recipe/manifest.json` retains output filenames and Kiki compatibility metadata: the Sol/Astra package IDs, version, overrides, and exact five-alias map (including `axon/gpt-6.3-astra`). Revisions can change without a version bump during refinement.

## Choose the included guidance

Both options default to on:

- `research` inserts `research-main.md` and `research-sub.md` before their verification headings, and `research-independent.md` after the software section. These files hold the original dedicated research sections, with their wording and placement preserved.
- `steer` gates the user, Sub, and agent/task reminder sources. Turning it off leaves those text slots empty; Independent steering stays off.

The switches isolate existing self-contained sections and event reminders. Judgment, craft, collaboration, and delivery remain the shared core.

```sh
node scripts/switch.mjs recipes
node scripts/switch.mjs install pi gpt-with-taste --without research
node scripts/switch.mjs install pi gpt-with-taste --without research --yes
```

The first install command previews the diff. Add `--yes` to apply; `--with research` turns that option back on. When switching the same installed recipe, unspecified options keep their installed values.

`src/build.mjs` evaluates the TOML at its defaults through `vendor/recipe-switch/src/recipe-toml.mjs`, then passes the six assembled texts to the adapters. The default build remains the committed `dist/`; the loader renders other choices through the same adapters. For Kiki, the loader materializes a native package with option syntax removed. The materialized package may contain inline text where section patches composed a slot.

### Add an option

Start with a self-contained unit of existing guidance. Declare its label and boolean default in `recipe/recipe.toml`, then gate a text source with `when = "<id>"` or `unless = "<id>"`. Ordered source arrays join their items with a blank line; a fully filtered slot stays declared as empty text.

For an insertion at a specific heading, move the section verbatim into a Markdown author and use a section patch, as `research` does:

```toml
[options.research]
name = "Research guidance"
default = true

[[options.research.patch]]
slot = "main.system"
section = "Verify what determines acceptance"
action = "before"
content = { file = "research-main.md" }
```

Slot targets are `common`, `main`, or `independent`, followed by `system`, `steering`, `anchor`, or `steering_sources.<source>`. `common` means `[prompts]`. A section title must match exactly one Markdown heading; headings in fenced code are skipped. Patches run in declaration order when the option is on. Actions are `prepend` and `append` within a slot or section, and `before`, `after`, `replace`, or `remove` for a section. A `remove` patch takes no content. Whole-slot insertions also support `append.main.steering = { file = "extra.md" }` and the corresponding `prepend` shorthand inside an option.

Add on/off tests in `scripts/recipe.test.mjs` that check the affected slots and preserved core. For a default-on extraction, `node scripts/build.mjs --check` should still match the existing committed bytes. Test the option through `scripts/switch.mjs` with temporary harness and loader homes before applying it to a real installation.

### Refresh the bundled loader

From a recipe-switch checkout beside this repository, run:

```sh
node scripts/vendor.mjs "../gpt-with-taste/vendor/recipe-switch"
```

The export includes the CLI, runtime, built-in plugins and licenses; `VENDORED.md` records its source commit and any copied working-tree changes. UI assets and development tools stay in the full recipe-switch checkout. Review the vendor diff and run this repository's tests after refreshing.

## Sol communication instructions

The Sol entry under `compatibility.kiki.packages` in `recipe/manifest.json` selects `recipe/sol/` through the same loader:

- `textOverrides.main` replaces the named level-two section with `main-collaboration.md`. The compiler requires exactly one matching heading and preserves the rest of Main.
- `textOverrides.agentSteer` selects `agent-steer.md` for both agent and task input. It is emitted inline in `sol.toml`, leaving the shared Astra Steer and managed export filenames intact.
- `mainFields` maps registered Kiki prompt-field ids to Markdown authors. `agent-send-guidance.md` and `thread-send-guidance.md` become the string values of `tool.agent-send.guidance` and `tool.thread-send.guidance` in `[prompts.main.fields]`.

Install this Sol package on a Kiki build that registers `tool.thread-send.guidance`; older builds reject the unknown field. This selection changes Sol's Main branch; Sub, Independent, Astra, the general Kiki bundle, and other harnesses retain their base instructions.

## Build one target

```sh
node scripts/build.mjs --target kiki
node scripts/build.mjs --target claude --check
```

Repeat `--target` to select several. A targeted build loads only those adapters. `--check` compares expected bytes with the explicit output list and reports stale or missing artifacts without writing.

Standalone Markdown and text resources preserve their behavior authors verbatim; research patches and selected compatibility replacements compose sections in place. TOML inline text decodes to the selected assembled text. Author paths, source versions, generator names, and rebuild instructions belong in sidecar metadata, separate from prompt bodies and callback context. Each `dist/<harness>/build-manifest.json` retains the compatibility metadata path, base author paths, adapter, source version, and generated files; its Kiki `packages` table also records package-specific selections. The full source composition is declared in `recipe/recipe.toml`. Adapter-specific `PROVENANCE.md` files retain transport attribution. For the managed Kiki operations checkout, its `build-sol-astra.mjs` bridge checks this same compiler output before mirroring the compatibility files.

## Add a harness

Create `adapters/<id>/build.mjs` with this export:

```js
export async function render({ root, meta, texts }) {
  return new Map([
    ['main.md', texts.main],
    // Native manifests, prompt files, and event adapters for this harness.
  ]);
}
```

The Map's keys are paths relative to `dist/<id>/`. Values are strings or Buffers. `texts` contains `main`, `sub`, `independent`, `userSteer`, `subSteer`, and `agentSteer`. The renderer produces files; it does not install them or contact a service. Register the ready target in `src/build.mjs`.

Use the harness's actual API and preserve its built-in tool, environment, role, and project context. Identify Main and Sub from a real runtime field or an explicit role selection. For Steer, confirm which agent consumes an event and when its context reaches the next model request. Keep original tool results intact. Handle runtime extension code inside that adapter rather than adding harness-specific conditions to the shared behavior text.

Add a consumer test that loads the actual generated module or manifest, exercises the relevant native callback with representative inputs, and checks role, source, placement, and repetition. Include the failures that could change installation or use. Reuse valid checks for unchanged code; model calls are not required for compilation, discovery, or event-routing fixtures.

Write the harness's activation, update, and removal steps in `docs/harnesses/<id>.md`. Then build it, check the generated bytes, and include its focused tests in the repository test command.

## Publish a change

Review the author diff alongside the generated diff. Check the affected adapter, existing consumers, instructions, and recovery path. Commit author sources and their generated files together. Install from the chosen local revision using the harness guide; manual update checks report available source changes without downloading or applying them.
