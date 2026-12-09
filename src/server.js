import { resolve } from 'node:path';
import { app } from './app.js';
import { config } from './config/env.js';
import { db } from './config/db.js';
export function startServer() {
  return app.listen(config.port, config.host, () => console.log(`\nOneShot · Полевой справочник\nLocal: http://${config.host}:${config.port}\nОстановка: Ctrl+C\n`));
}
if (process.argv[1] && resolve(process.argv[1]) === resolve('src/server.js')) {
  await db.$connect();
  const server = startServer();
  const stop = () => server.close(async () => { await db.$disconnect(); process.exit(0); });
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
