import httpClient from '@HELPER/httpClient';
import { apiAuthenticationHeader } from "@HELPER/function";
import Cookies from 'js-cookie';

export const getAllGroups = async function (condition = "") {
    try {
        return await httpClient.get(process.env.PROJECT_API + "/groups/fetch"+condition, {
            headers: {
                'Content-Type': 'application/json',
                'x-access-token': Cookies.get('token'),
            },
        });
    } catch (error) {
        throw error;
    }
};
export const searchGroups = async function (data) {
    try {
      return await httpClient.get(process.env.PROJECT_API + "/groups/search?"+data,{
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': Cookies.get('token'),
        },
    });
    }  catch (error) {
        throw error;
      }
  };
