export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.code === 'P2002') return res.status(409).json({ error: 'Запись с такими уникальными данными уже существует.' });
  if (error.code === 'P2025') return res.status(404).json({ error: 'Запись не найдена.' });
  if (error.code === 'P2003') return res.status(400).json({ error: 'Указанная связанная запись не существует.' });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Некорректный JSON.' });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Слишком большой запрос.' });
  const status = error.status || 500;
  if (status === 500 && process.env.NODE_ENV !== 'test') console.error(error);
  res.status(status).json({ error: status === 500 ? 'Ошибка сервера. Попробуйте позже.' : error.message });
}
