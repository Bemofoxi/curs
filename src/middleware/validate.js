import { z } from 'zod';
import { HttpError } from './errors.js';

export const validate = (schema, target = 'body') => (req, res, next) => {
  const parsed = schema.safeParse(req[target]);
  if (!parsed.success) return res.status(400).json({ error: 'Проверьте заполненные поля.', details: parsed.error.issues.map(i => ({ field: i.path.join('.'), message: i.message })) });
  req.validated ??= {};
  req.validated[target] = parsed.data;
  next();
};
export const idParam = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) throw new HttpError(400, 'ID должен быть положительным целым числом.');
  req.resourceId = id;
  next();
};
const text = (min, max) => z.string().trim().min(min).max(max);
const passwordLength = value => Buffer.byteLength(value, 'utf8') <= 72;
export const registerSchema = z.object({ name: text(2, 50), email: z.email().max(254).transform(s => s.toLowerCase()), password: z.string().min(10).max(72).refine(passwordLength, 'Пароль слишком длинный. Попробуйте короче.') }).strict();
export const loginSchema = z.object({ email: z.email().max(254).transform(s => s.toLowerCase()), password: z.string().min(1).max(72) }).strict();
export const articleSchema = z.object({
  slug: text(1, 80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: text(2, 100), subtitle: text(1, 100), excerpt: text(10, 500), content: text(20, 50000),
  image: z.string().regex(/^\/assets\/[a-zA-Z0-9_-]+\.(png|jpg|webp|svg)$/).nullable().optional(),
  region: z.enum(['world', 'barrens', 'glen', 'refuge', 'tower']),
  spoiler: z.boolean(),
  sourceUrl: z.url().max(1000).refine(s => s.startsWith('https://'), 'Нужна HTTPS-ссылка.'),
  sources: z.array(z.object({ url: z.url().max(1000).refine(s => s.startsWith('https://')), title: text(1, 160) }).strict()).max(20).optional(),
  aliases: z.array(text(1, 100)).max(50).optional(),
  tags: z.array(text(1, 50)).max(20).optional(),
  categoryId: z.number().int().positive(),
}).strict();
export const patchArticleSchema = articleSchema.partial().refine(x => Object.keys(x).length > 0, 'Нужно хотя бы одно поле.');
export const commentSchema = z.object({ body: text(1, 2000) }).strict();
export const listSchema = z.object({
  q: z.string().trim().max(100).optional(), category: text(1, 80).optional(),
  tag: text(1, 50).optional(),
  region: z.enum(['world', 'barrens', 'glen', 'refuge', 'tower']).optional(),
  spoilers: z.enum(['true', 'false']).default('false'),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
}).strict();
