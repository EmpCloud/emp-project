import config from 'config';
import jwt from 'jsonwebtoken';
import { getAccessToken } from '../utils/authCookie.js';

function verifySession(req, res, next) {
    const token = getAccessToken(req);
    if (!token) return res.sendStatus(401);

    const secrets = [config.get('token_secret'), config.get('user_token_secret')];
    const valid = secrets.some(secret => {
        try {
            jwt.verify(token, secret);
            return true;
        } catch {
            return false;
        }
    });

    if (!valid) return res.sendStatus(401);
    next();
}

export default verifySession;
