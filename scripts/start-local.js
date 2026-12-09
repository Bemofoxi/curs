import { setup } from './setup.js';
import { existsSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import dotenv from 'dotenv';
import EmbeddedPostgres from 'embedded-postgres';

setup();
dotenv.config({ quiet: true });
const dbUrl = new URL(process.env.DATABASE_URL);
const pg = new EmbeddedPostgres({
  databaseDir: resolve('.local/postgres'),
  user: decodeURIComponent(dbUrl.username),
  password: decodeURIComponent(dbUrl.password),
  port: Number(dbUrl.port || 55432),
  persistent: true,
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
  postgresFlags: ['-h', '127.0.0.1'],
  onLog: () => {},
  onError: (message) => { if (/FATAL|ERROR/i.test(String(message))) console.error(String(message)); },
});
const run = (file, args) => new Promise((resolveRun, reject) => {
  const child = spawn(process.execPath, [file, ...args], { stdio: 'inherit', windowsHide: true });
  child.on('error', reject);
  child.on('exit', (code) => code === 0 ? resolveRun() : reject(new Error(`${file}: ${code}`)));
});
let server;
let stopping = false;
let stopPoll;
async function stop() {
  if (stopping) return;
  stopping = true;
  clearInterval(stopPoll);
  if (server) await new Promise(r => server.close(r));
  const { db } = await import('../src/config/db.js');
  await db.$disconnect();
  await pg.stop();
  for (const file of ['.local/app.pid', '.local/stop-request']) if (existsSync(file)) unlinkSync(file);
  process.exit(0);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
try {
  if (!existsSync('.local/postgres/PG_VERSION')) await pg.initialise();
  await pg.start();
  const client = pg.getPgClient();
  await client.connect();
  const databaseName = dbUrl.pathname.slice(1);
  const found = await client.query('SELECT 1 FROM pg_database WHERE datname=$1', [databaseName]);
  if (!found.rowCount) {
    if (!/^[a-zA-Z0-9_]+$/.test(databaseName)) throw new Error('Недопустимое имя БД.');
    await client.query(`CREATE DATABASE "${databaseName}" WITH TEMPLATE template0 ENCODING 'UTF8' LC_COLLATE 'C' LC_CTYPE 'C'`);
  }
  await client.end();
  await run('node_modules/prisma/build/index.js', ['generate']);
  await run('node_modules/prisma/build/index.js', ['migrate', 'deploy']);
  await run('prisma/seed.js', []);
  const { startServer } = await import('../src/server.js');
  server = startServer();
  writeFileSync('.local/app.pid', String(process.pid));
  if (existsSync('.local/stop-request')) unlinkSync('.local/stop-request');
  stopPoll = setInterval(() => { if (existsSync('.local/stop-request')) stop(); }, 500);
} catch (error) {
  const details = error instanceof Error ? error.stack || error.message : String(error ?? 'Причина не была передана обработчику запуска.');
  console.error('Не удалось запустить вики:', details);
  try { await pg.stop(); } catch {}
  process.exitCode = 1;
}
