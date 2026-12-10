import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { db } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate, idParam, registerSchema, loginSchema, articleSchema, patchArticleSchema, commentSchema, listSchema } from '../middleware/validate.js';
import * as auth from '../controllers/auth.controller.js';
import * as articles from '../controllers/articles.controller.js';
import * as comments from '../controllers/comments.controller.js';
import { itemRecipes } from '../../prisma/expanded/items.js';

export const api = Router();
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Слишком много попыток входа. Повторите через 15 минут.' } });
api.get('/health', async (req, res) => { await db.$queryRaw`SELECT 1`; res.json({ status: 'ok', database: 'PostgreSQL', application: 'oneshot-wiki' }); });
api.get('/recipes', (req, res) => res.json({ items: itemRecipes }));
api.post('/auth/register', authLimit, validate(registerSchema), auth.register);
api.post('/auth/login', authLimit, validate(loginSchema), auth.login);
api.post('/auth/logout', auth.logout);
api.get('/auth/me', requireAuth, auth.me);
api.get('/categories', async (req, res) => res.json(await db.category.findMany({ orderBy: { id: 'asc' } })));
api.get('/categories/:id', idParam, async (req, res) => {
  const item = await db.category.findUnique({ where: { id: req.resourceId } });
  if (!item) return res.status(404).json({ error: 'Категория не найдена.' });
  res.json(item);
});
api.get('/catalog/stats', async (req, res) => {
  const [total, hidden, categories, groups] = await db.$transaction([
    db.article.count(), db.article.count({ where: { spoiler: true } }),
    db.category.findMany({ orderBy: { id: 'asc' }, include: { _count: { select: { articles: true } } } }),
    db.article.groupBy({ by: ['categoryId', 'spoiler'], _count: true }),
  ]);
  res.json({ total, hidden, categories: categories.map(c => ({ ...c, visible: groups.find(g => g.categoryId === c.id && !g.spoiler)?._count || 0, hidden: groups.find(g => g.categoryId === c.id && g.spoiler)?._count || 0 })) });
});
api.get('/articles', validate(listSchema, 'query'), articles.list);
api.get('/articles/by-slug/:slug', articles.bySlug);
api.get('/articles/:id', idParam, articles.byId);
api.post('/articles', requireAuth, requireRole('admin'), validate(articleSchema), articles.create);
api.patch('/articles/:id', requireAuth, requireRole('admin'), idParam, validate(patchArticleSchema), articles.patch);
api.delete('/articles/:id', requireAuth, requireRole('admin'), idParam, articles.remove);
api.get('/articles/:id/comments', idParam, comments.list);
api.post('/articles/:id/comments', requireAuth, idParam, validate(commentSchema), comments.create);
api.patch('/comments/:id', requireAuth, idParam, validate(commentSchema), comments.patch);
api.delete('/comments/:id', requireAuth, idParam, comments.remove);
