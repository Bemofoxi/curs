import { existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';

export function setup() {
  mkdirSync('.local', { recursive: true });
  if (!existsSync('.env')) {
    const password = randomBytes(20).toString('hex');
    const adminPassword = randomBytes(12).toString('base64url');
    writeFileSync('.env', `PORT=3000\nHOST=127.0.0.1\nDATABASE_URL=postgresql://oneshot:${password}@127.0.0.1:55432/oneshot?schema=public\nJWT_SECRET=${randomBytes(48).toString('hex')}\nADMIN_EMAIL=keeper@oneshot.local\nADMIN_NAME=Хранитель\nADMIN_PASSWORD=${adminPassword}\n`);
    writeFileSync('.local/Доступ администратора.txt', `Локальная учётная запись администратора\nEmail: keeper@oneshot.local\nПароль: ${adminPassword}\n\nНе публикуйте этот файл и .env.\n`);
    console.log('Созданы .env и .local/Доступ администратора.txt');
  }
}
if (process.argv[1] && resolve(process.argv[1]) === resolve('scripts/setup.js')) setup();
