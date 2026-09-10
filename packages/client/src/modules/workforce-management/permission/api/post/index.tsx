import { apiAuthenticationHeader } from "@HELPER/function";
import httpClient from '@HELPER/httpClient';
import Cookies from 'js-cookie';


export const createPermission = async function (permissionName,permissionConfig) {
  return await httpClient.post(process.env.PROJECT_API + "/permission/create",{
      permissionName:permissionName,
      permissionConfig:permissionConfig,
    }, {
      headers: {
          'Content-Type': 'application/json',
          'x-access-token': Cookies.get('token'),
      },
  });
};