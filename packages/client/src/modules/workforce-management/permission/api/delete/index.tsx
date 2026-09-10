// /permission/delete
import { apiAuthenticationHeader } from "@HELPER/function";
import httpClient from '@HELPER/httpClient';
import Cookies from 'js-cookie';
export const deletePermissionById = async function (id) {
    return await httpClient.delete(process.env.PROJECT_API + "/permission/delete?permissionId="+id,{
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': Cookies.get('token'),
        },
    });
};
export const deleteAllPermissions = async function () {
    return await httpClient.delete(process.env.PROJECT_API + "/permission/delete",{
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': Cookies.get('token'),
        },
    });
};