import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

for (const rel of ['plugin.json', path.join('.cursor-plugin', 'plugin.json')]) {
  const filePath = path.join(root, rel);
  const content = fs.readFileSync(filePath, 'utf8');
  const updated = content.replace(/("version"\s*:\s*)"[^"]+"/, `$1"${pkg.version}"`);
  fs.writeFileSync(filePath, updated, 'utf8');
  console.log(`Synced ${rel} -> ${pkg.version}`);
}
