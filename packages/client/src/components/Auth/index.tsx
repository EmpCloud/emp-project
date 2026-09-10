import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { validateSession } from '@WORKFORCE_MODULES/admin/api/get';
import { isPublicRoute } from '../../config/routePolicy';

const Auth = ({ children }: Record<string, any>) => {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState<any>(false);

    useEffect(() => {
        if (!router.isReady) return;
        if (isPublicRoute(router.pathname)) {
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
