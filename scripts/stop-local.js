import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import 'dotenv/config';

// Only stop the project instance whose PID file was written by our launcher.
const pidFile = resolve('.local/app.pid');
if (!existsSync(pidFile)) {
  console.log('Нет запущенного фонового экземпляра. Обычный npm start останавливается Ctrl+C.');
  process.exit(0);
}
const pid = Number(readFileSync(pidFile, 'utf8'));
if (!Number.isSafeInteger(pid) || pid < 1) throw new Error('Неверный app.pid.');
// The launcher checks this file and performs graceful shutdown itself.
const { writeFileSync } = await import('node:fs');
writeFileSync(resolve('.local/stop-request'), 'stop');
console.log('Запрос на остановку отправлен.');
