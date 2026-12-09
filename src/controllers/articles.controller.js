import * as articles from '../services/articles.service.js';
export const list = async (req, res) => res.json(await articles.listArticles(req.validated.query));
export const byId = async (req, res) => res.json(await articles.getArticle({ id: req.resourceId }));
export const bySlug = async (req, res) => res.json(await articles.getArticle({ slug: req.params.slug }));
export const create = async (req, res) => res.status(201).json(await articles.createArticle(req.validated.body, req.user.id));
export const patch = async (req, res) => res.json(await articles.patchArticle(req.resourceId, req.validated.body));
export const remove = async (req, res) => res.json(await articles.deleteArticle(req.resourceId));
