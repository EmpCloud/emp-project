import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { ToastContainer } from 'react-toastify';
import { TourProvider } from '@reactour/tour';
import { FullScreen, useFullScreenHandle } from 'react-full-screen';
import '../styles/globals.css';
import type { AppProps } from 'next/app';
import HeaderRoute from '../src/components/HeaderRoute';
import { noAuthRequired } from '../src/helper/noAuthRoute';
import Layout from '../src/layout';
import Cookies from 'js-cookie';
import 'react-toastify/dist/ReactToastify.css';
/* eslint-disable @next/next/no-img-element */
import Auth from '../src/components/Auth';
import { steps } from '../src/helper/tourSteps';
import SharedStateProvider from '../src/helper/SharedStateProvider'
import { handleSsoToken, hasSsoToken } from '../src/helper/sso'
import axios from 'axios';

axios.defaults.withCredentials = true;
// import { ErrorBoundary } from 'react-error-boundary';
function Loading({ conditon }: Record<string, any>) {
    return (
        conditon && (
            <div className='loader-wrapper'>
                <div className='loader'></div>
            </div>
        )
    );
}

export default function App({ Component, pageProps }: AppProps) {
    const handle = useFullScreenHandle();
    const router = useRouter();
    const [loading, setLoading] = useState<any>(false);
    // useEffect(() => {
    //     if (Cookies.get("token") == null) Router.push("/w-m/admin/sign-in");
    // }, [loading]);
    useEffect(() => {
        // Remove credentials left by older builds; current auth is HttpOnly.
        ['token', 'adminData', 'userData', 'password', 'userPassword', 'verifyToken'].forEach(name => {
            if (Cookies.get(name)) Cookies.remove(name);
        });
        const handleRouteStart = () => setLoading(true);
        const handleRouteEnd = () => setLoading(false);
        router.events.on('routeChangeStart', handleRouteStart);
        router.events.on('routeChangeComplete', handleRouteEnd);
        router.events.on('routeChangeError', handleRouteEnd);
        return () => {
            router.events.off('routeChangeStart', handleRouteStart);
            router.events.off('routeChangeComplete', handleRouteEnd);
            router.events.off('routeChangeError', handleRouteEnd);
        };
    }, [router.events]);
    const startLoading = () => {
        setLoading(true);
    };
    const stopLoading = () => {
        setLoading(false);
    };
    // SSO gate: check for ?sso_token= on initial page load.
    // hasSsoToken() is synchronous so the very first render shows a spinner
    // while the async token exchange is in flight.
    const [ssoProcessing, setSsoProcessing] = useState<any>(false);
    const ssoStarted = useRef(false);
    // Hydration-safe: detect SSO token only on the client after mount
    useEffect(() => {
        if (!hasSsoToken() || ssoStarted.current) return;
        ssoStarted.current = true;
        setSsoProcessing(true);
        handleSsoToken().then((handled) => {
            if (!handled) {
                // SSO exchange failed or token was invalid — let the app render normally
                setSsoProcessing(false);
            }
            // If handled === true the page is already navigating to /w-m/dashboard
        });
    }, []);
    useEffect(() => {
        const initialValue = (document.body.style as any).zoom;
        // Change zoom level on mount
        // (document.body.style as any).zoom = '80%';
        return () => {
            // Restore default value
            (document.body.style as any).zoom = initialValue;
        };
    }, []);
    // Show loading spinner while SSO token is being exchanged
    if (ssoProcessing) {
        return <Loading conditon={true} />;
    }

    return (
        <>
            {/* <ErrorBoundary> */}
            <SharedStateProvider>
            <TourProvider maskClassName='mask' className='reactour' steps={steps(router.pathname) as any}>
                <Auth>
                    <FullScreen handle={handle}>
                        <HeaderRoute path={router.pathname} />
                        <Loading conditon={loading} />
                        {noAuthRequired.includes(router.pathname) ? (
                            <Component {...{ pageProps, startLoading, stopLoading }} />
                        ) : (
                            <Layout>
                                <Component {...{ pageProps, startLoading, stopLoading }} />
                            </Layout>
                        )}
                        <ToastContainer position='top-right' autoClose={3000} hideProgressBar={false} newestOnTop={false} draggable={false} closeOnClick pauseOnHover />
                    </FullScreen>
                </Auth>
            </TourProvider>
            </SharedStateProvider>
            {/* </ErrorBoundary> */}
            {/* <Test3  /> */}
        </>
    );
}
