import express from 'express';
import helmet from 'helmet';
import { resolve } from 'node:path';
import { api } from './routes/api.js';
import { sameOrigin } from './middleware/auth.js';
import { errorHandler } from './middleware/errors.js';

export const app = express();
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'"], imgSrc: ["'self'", 'data:'], fontSrc: ["'self'"], connectSrc: ["'self'"], upgradeInsecureRequests: null } }, crossOriginEmbedderPolicy: false }));
app.use(sameOrigin);
app.use(express.json({ limit: '100kb' }));
app.use('/api', api);
app.use('/api', (req, res) => res.status(404).json({ error: 'Маршрут API не найден.' }));
app.get('/vendor/marked.js', (req, res) => res.sendFile(resolve('node_modules/marked/lib/marked.esm.js')));
app.get('/vendor/purify.js', (req, res) => res.sendFile(resolve('node_modules/dompurify/dist/purify.es.mjs')));
app.use(express.static(resolve('public'), { maxAge: '1h', setHeaders(res, file) {
  if (/\.(html|js|css)$/.test(file)) res.setHeader('Cache-Control', 'no-cache');
} }));
app.use((req, res) => {
  if (req.method === 'GET' && !req.path.includes('.')) return res.sendFile(resolve('public/index.html'));
  res.status(404).json({ error: 'Ресурс не найден.' });
});
app.use(errorHandler);
