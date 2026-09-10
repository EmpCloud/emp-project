import Cookies from 'js-cookie';
import httpClient from '@HELPER/httpClient';

export const validateSession = async function () {
    return await httpClient.get(process.env.PROJECT_API + '/admin/session', { withCredentials: true });
};

export const fetchProfile = async function () {
    return await httpClient.get(process.env.PROJECT_API + '/profile/fetch', {
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': Cookies.get('token'),
        },
    });
};
