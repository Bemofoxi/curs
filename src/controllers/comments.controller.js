import * as comments from '../services/comments.service.js';
export const list = async (req, res) => res.json(await comments.listComments(req.resourceId));
export const create = async (req, res) => res.status(201).json(await comments.createComment(req.resourceId, req.validated.body.body, req.user.id));
export const patch = async (req, res) => res.json(await comments.patchComment(req.resourceId, req.validated.body.body, req.user));
export const remove = async (req, res) => res.json(await comments.deleteComment(req.resourceId, req.user));
