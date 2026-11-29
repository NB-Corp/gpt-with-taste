/** Render Grok Build rules (.md) and subagent persona (.toml + .md). */
export async function render({ texts }) {
  const personaToml = [
    'name = "taste-worker"',
    'description = "Own a bounded task with judgment, craft, and verification."',
    'instructions_file = "sub.md"',
    '',
  ].join('\n');

  return new Map([
    ['rules/gpt-with-taste.md', texts.main],
    ['personas/sub.md', texts.sub],
    ['personas/taste-worker.toml', personaToml],
  ]);
}
