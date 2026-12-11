import { mkdir, copyFile } from 'node:fs/promises';
const source = new URL('../../../skills/references/', import.meta.url);
const target = new URL('../dist/references/', import.meta.url);
await mkdir(target, { recursive: true });
for (const name of ['cli-reference.md','skill-catalog.md']) {
  await copyFile(new URL(name, source), new URL(name, target));
}
