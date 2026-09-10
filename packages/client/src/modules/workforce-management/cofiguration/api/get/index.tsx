import { apiAuthenticationHeader } from '@HELPER/function';
import httpClient from '@HELPER/httpClient';
import Cookies from 'js-cookie';
export const fetchAdminConfig = async function () {
    return await httpClient.get(process.env.PROJECT_API + '/admin-config/fetch', {
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': Cookies.get('token'),
        },
    });
};
