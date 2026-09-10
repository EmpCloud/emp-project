const AUTH_COOKIE_NAME = 'token';
const AUTH_COOKIE_MAX_AGE = 24 * 60 * 60 * 1000;

function cookieOptions() {
    const isProduction = process.env.NODE_ENV === 'production';
    const options = {
        httpOnly: true,
        secure: isProduction,
        sameSite: process.env.AUTH_COOKIE_SAME_SITE || 'lax',
        path: '/',
        maxAge: AUTH_COOKIE_MAX_AGE,
    };

    if (process.env.AUTH_COOKIE_DOMAIN) options.domain = process.env.AUTH_COOKIE_DOMAIN;
    return options;
}

export function setAuthCookie(res, token) {
    res.cookie(AUTH_COOKIE_NAME, token, cookieOptions());
}

export function clearAuthCookie(res) {
    const { maxAge, ...options } = cookieOptions();
    res.clearCookie(AUTH_COOKIE_NAME, options);
}

export function getAccessToken(req) {
    return req.cookies?.[AUTH_COOKIE_NAME] || req.header('x-access-token');
}

export function secureAuthResponses(req, res, next) {
    const send = res.send.bind(res);

    res.send = body => {
        const data = body?.body?.data;
        if (data?.accessToken) {
            setAuthCookie(res, data.accessToken);
            delete data.accessToken;
        }
        return send(body);
    };

    next();
}
