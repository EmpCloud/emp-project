import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { validateSession } from '@WORKFORCE_MODULES/admin/api/get';

const publicRoutes = new Set([
    '/',
    '/404',
    '/projects/emp-wm',
    '/projects/emp-wm-signup',
    '/w-m/member/login',
    '/w-m/member/member-email-verification',
    '/w-m/member/forgot-password',
    '/w-m/member/reset-password',
    '/w-m/admin/sign-in',
    '/w-m/admin/sign-up',
    '/w-m/admin/admin-email-verification',
    '/w-m/admin/resendMail',
    '/w-m/admin/forgot-password',
    '/w-m/admin/reset-password',
]);

const Auth = ({ children }: Record<string, any>) => {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState<any>(false);

    useEffect(() => {
        if (!router.isReady) return;
        if (publicRoutes.has(router.pathname)) {
            setIsAuthenticated(true);
            return;
        }

        let active = true;
        setIsAuthenticated(false);
        validateSession()
            .then(() => {
                if (active) setIsAuthenticated(true);
            })
            .catch(() => {
                if (active) router.replace('/w-m/admin/sign-in');
            });

        return () => {
            active = false;
        };
    }, [router]);

    if (!router.isReady || !isAuthenticated) return null;
    return <>{children}</>;
};

export default Auth;
