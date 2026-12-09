import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { articles } from '../prisma/content.js';

const files = [];
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path); else if (path.endsWith('.js')) files.push(path);
  }
}
for (const dir of ['src', 'public', 'scripts', 'prisma', 'tests']) walk(dir);
let failed = false;
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8', windowsHide: true });
  if (result.status !== 0) { console.error(file, result.stderr); failed = true; }
}
const slugs = new Set(articles.map(a => a.slug));
for (const a of articles) {
  if (a.image && !existsSync(resolve('public' + a.image))) { console.error('Не найдено изображение:', a.image); failed = true; }
  for (const link of a.content.matchAll(/\]\(\/article\/([a-z0-9-]+)\)/g)) {
    if (!slugs.has(link[1])) { console.error('Не найдена статья:', link[1]); failed = true; }
  }
}
for (const asset of readFileSync('public/styles.css', 'utf8').matchAll(/url\(['"]?(\/assets\/[^)'"\s]+)/g)) {
  if (!existsSync(resolve('public' + asset[1]))) { console.error('Не найден ресурс:', asset[1]); failed = true; }
}
if (failed) process.exit(1);
console.log(`Проверены синтаксис ${files.length} JS-файлов, изображения и ссылки ${articles.length} статей.`);
