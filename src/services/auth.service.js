import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db, accountUser } from '../config/db.js';
import { config } from '../config/env.js';
import { HttpError } from '../middleware/errors.js';

const dummyHash = await bcrypt.hash('constant-time-login-dummy-value', 12);
function session(user) {
  return { user, token: jwt.sign({}, config.secret, { subject: String(user.id), issuer: 'oneshot-wiki', algorithm: 'HS256', expiresIn: '2h' }) };
}
export async function register({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await db.user.create({ data: { name, email, passwordHash, role: 'user' }, select: accountUser });
  return session(user);
}
export async function login({ email, password }) {
  const found = await db.user.findUnique({ where: { email } });
  const matches = await bcrypt.compare(password, found?.passwordHash || dummyHash);
  if (!found || !matches) throw new HttpError(401, 'Неверный email или пароль.');
  const { passwordHash, ...user } = found;
  return session(user);
}
