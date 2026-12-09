import * as auth from '../services/auth.service.js';
import { config } from '../config/env.js';

function respond(res, result, status) {
  res.cookie('session', result.token, { httpOnly: true, sameSite: 'strict', secure: config.production, maxAge: 2 * 60 * 60 * 1000, path: '/' });
  res.status(status).json(result);
}
export const register = async (req, res) => respond(res, await auth.register(req.validated.body), 201);
export const login = async (req, res) => respond(res, await auth.login(req.validated.body), 200);
export const me = (req, res) => res.json(req.user);
export const logout = (req, res) => { res.clearCookie('session', { path: '/', httpOnly: true, sameSite: 'strict', secure: config.production }); res.json({ message: 'Вы вышли из аккаунта.' }); };
