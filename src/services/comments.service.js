import { db, publicUser } from '../config/db.js';
import { HttpError } from '../middleware/errors.js';
import { getArticle } from './articles.service.js';

const include = { author: { select: publicUser } };
export async function listComments(articleId) {
  await getArticle({ id: articleId });
  return db.comment.findMany({ where: { articleId }, include, orderBy: { createdAt: 'asc' }, take: 200 });
}
export async function createComment(articleId, body, authorId) {
  await getArticle({ id: articleId });
  return db.comment.create({ data: { articleId, body, authorId }, include });
}
async function owned(id, user) {
  const comment = await db.comment.findUnique({ where: { id } });
  if (!comment) throw new HttpError(404, 'Комментарий не найден.');
  if (user.id !== comment.authorId && user.role !== 'admin') throw new HttpError(403, 'Вы можете изменять только свои комментарии.');
  return comment;
}
export async function patchComment(id, body, user) {
  await owned(id, user);
  return db.comment.update({ where: { id }, data: { body }, include });
}
export async function deleteComment(id, user) {
  await owned(id, user);
  await db.comment.delete({ where: { id } });
  return { message: 'Комментарий удалён.' };
}
