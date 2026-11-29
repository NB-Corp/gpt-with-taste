const json = value => `${JSON.stringify(value, null, 2)}\n`;

/** Render Cursor 3.x rules (.mdc), subagent (.md), plugin manifest, and user-rules copy. */
export async function render({ meta, texts }) {
  const rule = [
    '---',
    'description: GPT with Taste — standing judgment, plain human prose, and engineering craft across Agent sessions.',
    'alwaysApply: true',
    '---',
    '',
    texts.main,
  ].join('\n');

  const agent = [
    '---',
    'name: taste-worker',
    'description: Own a bounded task with judgment, craft, and verification.',
    '---',
    '',
    texts.sub,
  ].join('\n');

  const pluginManifest = {
    name: meta.id,
    version: meta.version,
    description: meta.description,
    author: { name: 'NB Corp' },
    homepage: 'https://nb-corp.github.io/gpt-with-taste/',
    repository: 'https://github.com/NB-Corp/gpt-with-taste',
    license: 'MIT',
    rules: './rules',
    agents: './agents',
    keywords: [
      'gpt-6-2',
      'cursor-rules',
      'anti-slop',
      'plain-language',
      'coding-agent',
      'taste',
    ],
  };

  return new Map([
    ['rules/gpt-with-taste.mdc', rule],
    ['agents/taste-worker.md', agent],
    ['.cursor-plugin/plugin.json', json(pluginManifest)],
    ['user-rules.md', texts.main],
  ]);
}
