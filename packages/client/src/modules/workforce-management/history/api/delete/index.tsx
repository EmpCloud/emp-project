import httpClient from '@HELPER/httpClient';
import { apiAuthenticationHeader } from "@HELPER/function";
export const deleteConfigDetails = async function (id : string) {
    return await httpClient.delete(
      process.env.PROJECT_API + "/admin-config/activity/delete?activityId="+ id,apiAuthenticationHeader
    );
};
