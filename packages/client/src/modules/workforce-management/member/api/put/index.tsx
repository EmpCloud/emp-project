import httpClient from '@HELPER/httpClient';
export const resetPasswordMember = async function (data) {
    return await httpClient.put(process.env.PROJECT_API + '/reset-password', data);
};
