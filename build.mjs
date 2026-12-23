import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const modules = [
  'data/samples.js',
  'data/microorganisms.js',
  'data/diagnostics.js',
  'data/medications.js',
  'data/patientSafety.js',
  'data/recommendations.js',
  'cases/utils.js',
  'cases/cystite.js',
  'cases/endocardite.js',
  'cases/tuberculose.js',
  'cases/chlamydia.js',
  'cases/syphilis.js',
  'cases/gonorrhea.js',
  'cases/meningite.js',
  'cases/index.js',
  'src/engine.js',
  'src/art.js',
  'src/main.js'
];

const sources = await Promise.all(modules.map((path) => readFile(join(root, path), 'utf8')));
const javascript = sources
  .join('\n\n')
  .replace(/^import\s+[^;]+?;\s*$/gm, '')
  .replace(/^export\s+/gm, '')
  .replace(/<\/script/gi, '<\\/script');
const css = await readFile(join(root, 'src/styles.css'), 'utf8');
const template = await readFile(join(root, 'index.template.html'), 'utf8');
const html = template
  .replace('/* INLINE_CSS */', () => css)
  .replace('/* INLINE_JS */', () => javascript);

await writeFile(join(root, 'index.html'), html);
console.log(`index.html généré avec ${modules.length} modules.`);
