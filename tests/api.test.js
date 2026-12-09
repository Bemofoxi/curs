import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import 'dotenv/config';
import pg from 'pg';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// A fresh disposable database keeps tests away from the running wiki's data.
const originalUrl = process.env.DATABASE_URL;
if (!originalUrl) throw new Error('Запустите npm start один раз, чтобы подготовить .env и PostgreSQL.');
const url = new URL(originalUrl);
const database = `oneshot_test_${randomBytes(6).toString('hex')}`;
const maintenanceUrl = new URL(originalUrl);
maintenanceUrl.pathname = '/postgres';
maintenanceUrl.search = '';
const maintenance = new pg.Client({ connectionString: maintenanceUrl.toString() });
url.pathname = `/${database}`;
process.env.DATABASE_URL = url.toString();
process.env.NODE_ENV = 'test';
let app, db, adminToken, userToken, otherToken, categoryId, articleId, commentId, testUserId;
const password = 'Only-for-tests-98331';
const article = () => ({ slug: 'test-page', title: 'Тестовая запись', subtitle: 'Для проверки API', excerpt: 'Проверочная статья для изолированной тестовой базы.', content: '## Проверка\n\nТекст страницы для проверки полного цикла CRUD.', image: '/assets/niko.png', region: 'world', spoiler: false, sourceUrl: 'https://example.test/source', categoryId });
const bearer = token => ({ Authorization: `Bearer ${token}` });

before(async () => {
  await maintenance.connect();
  await maintenance.query(`CREATE DATABASE "${database}" WITH TEMPLATE template0 ENCODING 'UTF8' LC_COLLATE 'C' LC_CTYPE 'C'`);
  const migration = spawnSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], { env: process.env, encoding: 'utf8', windowsHide: true });
  assert.equal(migration.status, 0, migration.stderr);
  ({ app } = await import('../src/app.js'));
  ({ db } = await import('../src/config/db.js'));
  categoryId = (await db.category.create({ data: { slug: 'test', name: 'Тест', description: 'Для проверки' } })).id;
  const admin = await db.user.create({ data: { email: 'admin@example.test', name: 'Администратор', passwordHash: await bcrypt.hash(password, 10), role: 'admin' } });
  adminToken = jwt.sign({}, process.env.JWT_SECRET, { subject: String(admin.id), issuer: 'oneshot-wiki', expiresIn: '1h' });
});

after(async () => {
  if (db) await db.$disconnect();
  // Only the generated test database name is ever passed to DROP DATABASE.
  if (/^oneshot_test_[a-f0-9]{12}$/.test(database)) await maintenance.query(`DROP DATABASE IF EXISTS "${database}" WITH (FORCE)`);
  await maintenance.end();
});

test('регистрация: роль user, bcrypt-хеш, JWT и HttpOnly cookie', async () => {
  const res = await request(app).post('/api/auth/register').send({ email: 'reader@example.test', name: 'Читатель', password });
  assert.equal(res.status, 201);
  assert.equal(res.body.user.role, 'user');
  assert.ok(!JSON.stringify(res.body).includes('passwordHash'));
  assert.match(res.headers['set-cookie'][0], /HttpOnly/);
  assert.match(res.headers['set-cookie'][0], /SameSite=Strict/);
  assert.equal(jwt.verify(res.body.token, process.env.JWT_SECRET, { issuer: 'oneshot-wiki' }).sub, String(res.body.user.id));
  testUserId = res.body.user.id;
  userToken = res.body.token;
  const user = await db.user.findUnique({ where: { id: testUserId } });
  assert.notEqual(user.passwordHash, password);
  assert.ok(await bcrypt.compare(password, user.passwordHash));
});

test('нельзя назначить себе admin или передать лишние поля', async () => {
  const res = await request(app).post('/api/auth/register').send({ email: 'intruder@example.test', name: 'Читатель', password, role: 'admin' });
  assert.equal(res.status, 400);
  assert.equal(await db.user.count({ where: { email: 'intruder@example.test' } }), 0);
});

test('повторный email возвращает 409', async () => {
  const res = await request(app).post('/api/auth/register').send({ email: 'READER@example.test', name: 'Повтор', password });
  assert.equal(res.status, 409);
});

test('вход: верный и неверный пароль', async () => {
  const ok = await request(app).post('/api/auth/login').send({ email: 'reader@example.test', password });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.token);
  const denied = await request(app).post('/api/auth/login').send({ email: 'reader@example.test', password: 'incorrect' });
  assert.equal(denied.status, 401);
});

test('создание статьи: 401 без JWT и 403 для user', async () => {
  assert.equal((await request(app).post('/api/articles').send(article())).status, 401);
  assert.equal((await request(app).post('/api/articles').set(bearer(userToken)).send(article())).status, 403);
});

test('администратор создаёт статью со связанными данными Prisma', async () => {
  const res = await request(app).post('/api/articles').set(bearer(adminToken)).send(article());
  assert.equal(res.status, 201);
  assert.equal(res.body.category.slug, 'test');
  assert.equal(res.body.author.name, 'Администратор');
  assert.ok(!JSON.stringify(res.body).includes('passwordHash'));
  assert.ok(!JSON.stringify(res.body).includes('admin@example.test'));
  articleId = res.body.id;
});

test('чтение списка, поиск по содержимому и чтение по ID/slug', async () => {
  const list = await request(app).get('/api/articles?q=полного&category=test');
  assert.equal(list.status, 200);
  assert.equal(list.body.total, 1);
  assert.equal((await request(app).get(`/api/articles/${articleId}`)).body.slug, 'test-page');
  assert.equal((await request(app).get('/api/articles/by-slug/test-page')).body.id, articleId);
  assert.equal((await request(app).get(`/api/categories/${categoryId}`)).body.name, 'Тест');
});

test('PATCH сохраняет правки; дубликат slug возвращает 409', async () => {
  const res = await request(app).patch(`/api/articles/${articleId}`).set(bearer(adminToken)).send({ title: 'Изменённая запись' });
  assert.equal(res.status, 200);
  assert.equal(res.body.title, 'Изменённая запись');
  assert.equal((await request(app).post('/api/articles').set(bearer(adminToken)).send(article())).status, 409);
});

test('валидация типов, ID, внешнего ключа и JSON', async () => {
  assert.equal((await request(app).post('/api/auth/register').send({ email: 'long@example.test', name: 'Читатель', password: 'я'.repeat(50) })).status, 400);
  assert.equal((await request(app).get('/api/articles/no')).status, 400);
  assert.equal((await request(app).get('/api/articles?page=0')).status, 400);
  assert.equal((await request(app).get('/api/articles?spoilers=maybe')).status, 400);
  assert.equal((await request(app).patch(`/api/articles/${articleId}`).set(bearer(adminToken)).send({ spoiler: 'true' })).status, 400);
  assert.equal((await request(app).patch(`/api/articles/${articleId}`).set(bearer(adminToken)).send({})).status, 400);
  assert.equal((await request(app).patch(`/api/articles/${articleId}`).set(bearer(adminToken)).send({ categoryId: 999999 })).status, 400);
  assert.equal((await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad')).status, 400);
});

test('фильтр спойлеров скрывает страницы из обычного списка', async () => {
  await request(app).patch(`/api/articles/${articleId}`).set(bearer(adminToken)).send({ spoiler: true });
  assert.equal((await request(app).get('/api/articles')).body.total, 0);
  assert.equal((await request(app).get('/api/articles?spoilers=true')).body.total, 1);
  const stats=await request(app).get('/api/catalog/stats');
  assert.equal(stats.status,200);
  assert.equal(stats.body.total,1);
  assert.equal(stats.body.hidden,1);
  assert.equal(stats.body.categories[0]._count.articles,1);
  await request(app).patch(`/api/articles/${articleId}`).set(bearer(adminToken)).send({ spoiler: false });
});

test('поиск по английскому имени и фильтр темы',async()=>{
  const changed=await request(app).patch(`/api/articles/${articleId}`).set(bearer(adminToken)).send({aliases:['BATTERY'],tags:['головоломки'],sources:[{url:'https://example.test/check',title:'Проверка источника'}]});
  assert.equal(changed.status,200);
  assert.ok(!('seedHash' in changed.body));
  assert.equal((await request(app).get('/api/articles?q=battery')).body.total,1);
  assert.equal((await request(app).get('/api/articles?tag='+encodeURIComponent('головоломки'))).body.total,1);
  const recipes=await request(app).get('/api/recipes');
  assert.equal(recipes.status,200);
  assert.equal(recipes.body.items.length,21);
});

test('нельзя подменить владельца статьи или комментария', async () => {
  assert.equal((await request(app).post(`/api/articles/${articleId}/comments`).set(bearer(userToken)).send({ body: 'Проверка', authorId: 1 })).status, 400);
  assert.equal((await request(app).post('/api/articles').set(bearer(adminToken)).send({ ...article(), slug: 'owner-hack', userId: 9 })).status, 400);
});

test('комментарий привязывается к пользователю из JWT', async () => {
  const res = await request(app).post(`/api/articles/${articleId}/comments`).set(bearer(userToken)).send({ body: 'Полезная заметка.' });
  assert.equal(res.status, 201);
  assert.equal(res.body.authorId, testUserId);
  commentId = res.body.id;
  const list = await request(app).get(`/api/articles/${articleId}/comments`);
  assert.equal(list.body[0].author.name, 'Читатель');
  assert.ok(!JSON.stringify(list.body).includes('passwordHash'));
});

test('чужие комментарии защищены; автор может редактировать свой', async () => {
  const other = await request(app).post('/api/auth/register').send({ email: 'other@example.test', name: 'Другой читатель', password });
  otherToken = other.body.token;
  assert.equal((await request(app).patch(`/api/comments/${commentId}`).set(bearer(otherToken)).send({ body: 'Чужая правка' })).status, 403);
  assert.equal((await request(app).delete(`/api/comments/${commentId}`).set(bearer(otherToken))).status, 403);
  const changed = await request(app).patch(`/api/comments/${commentId}`).set(bearer(userToken)).send({ body: 'Исправленная заметка.' });
  assert.equal(changed.status, 200);
  assert.equal(changed.body.body, 'Исправленная заметка.');
});

test('JWT: подделка и истёкшая сессия дают 401; cookie работает', async () => {
  assert.equal((await request(app).get('/api/auth/me').set(bearer('bad-token'))).status, 401);
  const expired = jwt.sign({}, process.env.JWT_SECRET, { subject: String(testUserId), issuer: 'oneshot-wiki', expiresIn: -1 });
  assert.equal((await request(app).get('/api/auth/me').set(bearer(expired))).status, 401);
  const profile = await request(app).get('/api/auth/me').set('Cookie', `session=${userToken}`);
  assert.equal(profile.status, 200);
  assert.equal(profile.body.id, testUserId);
});

test('запросы с другого сайта отклоняются', async () => {
  const res = await request(app).post('/api/auth/logout').set('Origin', 'https://untrusted.example');
  assert.equal(res.status, 403);
});

test('удаление комментария администратором и статьи с каскадом', async () => {
  assert.equal((await request(app).delete(`/api/comments/${commentId}`).set(bearer(adminToken))).status, 200);
  await request(app).post(`/api/articles/${articleId}/comments`).set(bearer(userToken)).send({ body: 'Для проверки каскада.' });
  assert.equal((await request(app).delete(`/api/articles/${articleId}`).set(bearer(adminToken))).status, 200);
  assert.equal(await db.comment.count({ where: { articleId } }), 0);
  assert.equal((await request(app).get(`/api/articles/${articleId}`)).status, 404);
});

test('logout очищает cookie; неизвестный API возвращает JSON 404', async () => {
  const logout = await request(app).post('/api/auth/logout');
  assert.equal(logout.status, 200);
  assert.match(logout.headers['set-cookie'][0], /Expires=Thu, 01 Jan 1970/);
  const missing = await request(app).get('/api/not-a-route');
  assert.equal(missing.status, 404);
  assert.match(missing.headers['content-type'], /application\/json/);
});

test('централизованный обработчик скрывает внутренние ошибки 500', async () => {
  const { errorHandler } = await import('../src/middleware/errors.js');
  let status, body;
  const res = { headersSent: false, status(value) { status = value; return this; }, json(value) { body = value; } };
  errorHandler(new Error('internal database password'), {}, res, () => {});
  assert.equal(status, 500);
  assert.equal(body.error, 'Ошибка сервера. Попробуйте позже.');
  assert.ok(!JSON.stringify(body).includes('password'));
});
