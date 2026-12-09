import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { db, accountUser } from '../config/db.js';
import { HttpError } from './errors.js';

export async function requireAuth(req, res, next) {
  const bearer = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  const cookie = req.headers.cookie?.split(';').map(x => x.trim()).find(x => x.startsWith('session='))?.slice(8);
  let payload;
  try {
    payload = jwt.verify(bearer || cookie || '', config.secret, { algorithms: ['HS256'], issuer: 'oneshot-wiki' });
  } catch { throw new HttpError(401, 'Войдите в аккаунт. Сессия отсутствует или истекла.'); }
  const id = Number(payload.sub);
  if (!Number.isSafeInteger(id)) throw new HttpError(401, 'Некорректная сессия.');
  req.user = await db.user.findUnique({ where: { id }, select: accountUser });
  if (!req.user) throw new HttpError(401, 'Пользователь не найден.');
  next();
}
export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) throw new HttpError(401, 'Сначала войдите в аккаунт.');
  if (!roles.includes(req.user.role)) throw new HttpError(403, 'Для этого действия нужны права администратора.');
  next();
};
export function sameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || !req.headers.origin) return next();
  let origin;
  try { origin = new URL(req.headers.origin); } catch { throw new HttpError(403, 'Запрос с другого сайта запрещён.'); }
  if (origin.host !== req.headers.host) throw new HttpError(403, 'Запрос с другого сайта запрещён.');
  next();
}
