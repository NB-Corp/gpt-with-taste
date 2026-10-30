#!/usr/bin/env node
// Use the bundled loader, this recipe source and this checkout's adapters.
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {main} from '../vendor/recipe-switch/bin/recipe-switch.mjs';
import {Service} from '../vendor/recipe-switch/src/service.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));

class LocalRecipeService extends Service {
  async config() {
    const config = await super.config();
    return {...config, gwt: ROOT, sources: [ROOT,
      ...config.sources.filter(source => path.resolve(source) !== path.resolve(ROOT))]};
  }
}

export async function run(argv = process.argv.slice(2)) {
  process.env.RECIPE_SWITCH_GWT = ROOT;
  return main(argv, new LocalRecipeService());
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  run().catch(error => { console.error(`recipe-switch: ${error.message}`); process.exitCode = 1; });
