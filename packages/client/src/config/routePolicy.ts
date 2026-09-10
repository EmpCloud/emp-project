const PUBLIC_ROUTE_PATTERNS = [
    /^\/$/,
    /^\/(?:403|404|500|unauthorized)$/,
    /^\/projects\/emp-wm(?:-signup)?$/,
    /^\/w-m\/admin\/(?:sign-in|sign-up|admin-email-verification|resendMail|forgot-password|reset-password)$/,
    /^\/w-m\/member\/(?:login|member-email-verification|forgot-password|reset-password)$/,
    /^\/w-m\/social-auth\/(?:facebook-call|google-call|twitter-call)$/,
];

const FRAMELESS_ROUTE_PATTERNS = [
    ...PUBLIC_ROUTE_PATTERNS,
    /^\/w-m\/cofiguration$/,
    /^\/w-m\/pricing$/,
    /^\/w-m\/select-dashboard$/,
];

const normalizePath = (pathname: string) => {
    if (!pathname || pathname === '/') return '/';
    return pathname.replace(/\/+$/, '');
};

const matches = (pathname: string, patterns: RegExp[]) => {
    const normalizedPath = normalizePath(pathname);
    return patterns.some(pattern => pattern.test(normalizedPath));
};

export const isPublicRoute = (pathname: string) => matches(pathname, PUBLIC_ROUTE_PATTERNS);

export const usesApplicationLayout = (pathname: string) => !matches(pathname, FRAMELESS_ROUTE_PATTERNS);
