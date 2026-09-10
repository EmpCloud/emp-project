export function getAccessToken(req) {
    return req.cookies?.token || req.header('x-access-token');
}
