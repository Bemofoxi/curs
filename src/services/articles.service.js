import { db, publicUser } from '../config/db.js';
import { HttpError } from '../middleware/errors.js';

const include = { category: true, author: { select: publicUser }, _count: { select: { comments: true } } };
export async function listArticles({ q, category, region, tag, spoilers, page, limit }) {
  const where = {
    ...(category && { category: { slug: category } }), ...(region && { region }),
    ...(spoilers !== 'true' && { spoiler: false }),
    ...(tag && { tags: { has: tag } }),
    ...(q && { OR: [...['title', 'subtitle', 'excerpt', 'content'].map(field => ({ [field]: { contains: q, mode: 'insensitive' } })), { aliases: { has: q.toLowerCase() } }] }),
  };
  const [items, total] = await db.$transaction([
    db.article.findMany({ where, select: { id: true, slug: true, title: true, subtitle: true, excerpt: true, image: true, region: true, spoiler: true, aliases: true, tags: true, updatedAt: true, category: true, _count: { select: { comments: true } } }, orderBy: { id: 'asc' }, skip: (page - 1) * limit, take: limit }),
    db.article.count({ where }),
  ]);
  return { items, total, page, pages: Math.ceil(total / limit) };
}
export async function getArticle(where) {
  const article = await db.article.findUnique({ where, include, omit: { seedHash: true } });
  if (!article) throw new HttpError(404, 'Статья не найдена.');
  return article;
}
const normalize = data => ({ ...data, ...(data.aliases && { aliases: [...new Set(data.aliases.map(a => a.toLowerCase()))] }) });
export const createArticle = (data, authorId) => db.article.create({ data: { ...normalize(data), authorId }, include, omit: { seedHash: true } });
export const patchArticle = (id, data) => db.article.update({ where: { id }, data: normalize(data), include, omit: { seedHash: true } });
export const deleteArticle = async id => { await db.article.delete({ where: { id } }); return { message: 'Статья удалена.' }; };
