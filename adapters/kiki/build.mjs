import {markdown, TEXT_KEYS} from '../../src/build.mjs';

const quote = value => JSON.stringify(value);
function recipe(meta, {id, name, version, main, sub, independent, userSteer, subSteer, agentSteer,
  agentSteerText, mainFields = {}, parentSteering, threadSteering}) {
  const agentSteering = agentSteerText === undefined ? `{ file = ${quote(agentSteer)} }` : `{ text = ${quote(agentSteerText)} }`;
  const optionsBlock = parentSteering ? `\n[options.${parentSteering.option}]\nname = ${quote(parentSteering.name)}\ndescription = ${quote(parentSteering.description)}\ndefault = false\n` : '';
  const parentSteerLine = parentSteering ? `\nparent_steering = { file = ${quote(parentSteering.output)}, when = ${quote(parentSteering.option)} }` : '';
  const fields = Object.keys(mainFields).length ? `\n[prompts.main.fields]\n${Object.entries(mainFields)
    .map(([key, value]) => `${quote(key)} = ${quote(value)}`).join('\n')}\n` : '';
  const threadSteer = threadSteering
    ? `\n[prompts.main.steering_sources.thread]\nmode = "custom"\ncustom = { steering = { file = ${quote(threadSteering.output)} }, steering_on_turn = true, steering_on_input = true, steering_interval_steps = 0 }\n`
    : Object.prototype.hasOwnProperty.call(mainFields, 'tool.thread-send.guidance')
      ? `\n[prompts.main.steering_sources.thread]\nmode = "inherit"\n` : '';
  return `schema_version = 1
id = ${quote(id)}
name = ${quote(name)}
version = ${quote(version)}
description = ${quote(meta.description)}
${optionsBlock}
[prompts]
system = { file = ${quote(sub)} }
steering = { file = ${quote(subSteer)} }${parentSteerLine}
steering_on_turn = true
steering_on_input = true
steering_interval_steps = 0

[prompts.steering_sources.agent]
mode = "inherit"

[prompts.main]
system = { file = ${quote(main)} }
steering = { file = ${quote(userSteer)} }
steering_on_turn = true
steering_on_input = true
steering_interval_steps = 0
${fields}${threadSteer}
[prompts.main.steering_sources.agent]
mode = "custom"
custom = { steering = ${agentSteering}, steering_on_turn = true, steering_on_input = true, steering_interval_steps = 0 }

[prompts.main.steering_sources.task]
mode = "custom"
custom = { steering = ${agentSteering}, steering_on_turn = true, steering_on_input = true, steering_interval_steps = 0 }

[prompts.independent]
system = { file = ${quote(independent)} }
steering = "off"
steering_on_turn = false
steering_on_input = false
steering_interval_steps = 0

[prompts.independent.steering_sources.agent]
mode = "off"

[prompts.independent.steering_sources.task]
mode = "off"
`;
}

export async function render({meta, texts, kikiPackages}) {
  const files = new Map(TEXT_KEYS.map(key => [meta.texts[key], markdown(meta, texts, 'kiki', key)]));
  files.set('recipe.toml', recipe(meta, {id: meta.id, name: meta.name, version: meta.version, ...meta.texts}));

  const legacy = meta.compatibility.kiki;
  const common = {sub: 'sol-astra-sub.md', userSteer: 'sol-astra-main-steering.md',
    subSteer: 'sol-astra-sub-steering.md', agentSteer: 'sol-astra-main-agent-steering.md'};
  for (const [key, file] of Object.entries(common))
    files.set(`sol-astra/${file}`, markdown(meta, texts, 'kiki', key));
  const models = {};
  for (const {pack, texts: selected, mainFields, parentSteering, threadSteering} of kikiPackages) {
    for (const key of ['main', 'independent'])
      files.set(`sol-astra/${pack[key]}`, markdown(meta, selected, 'kiki', key));
    if (parentSteering)
      files.set(`sol-astra/${parentSteering.output}`, parentSteering.text);
    if (threadSteering) {
      const target = `sol-astra/${threadSteering.output}`;
      if (files.has(target) && files.get(target) !== threadSteering.text)
        throw new Error(`${pack.file}: conflicting threadSteering output ${threadSteering.output}`);
      files.set(target, threadSteering.text);
    }
    files.set(`sol-astra/${pack.file}`, recipe(meta, {...pack, ...common, version: legacy.version, mainFields, parentSteering, threadSteering,
      ...(pack.textOverrides?.agentSteer ? {agentSteerText: selected.agentSteer} : {})}));
    for (const alias of pack.aliases) models[alias] = pack.file;
  }
  files.set('sol-astra/mapping.json', JSON.stringify({schema: 1, models}, null, 2) + '\n');
  return files;
}
