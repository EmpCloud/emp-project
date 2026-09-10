import httpClient from '@HELPER/httpClient';
import Cookies from 'js-cookie';

const headers = () => ({
    'Content-Type': 'application/json',
    'x-access-token': Cookies.get('token'),
});

export const updateSprint = async function (sprintId: string, data: {
    name?: string;
    goal?: string;
    startDate?: string;
    endDate?: string;
    plannedPoints?: number;
}) {
    try {
        return await httpClient.put(
            process.env.PROJECT_API + '/sprint/' + sprintId,
            data,
            { headers: headers() }
        );
    } catch (error) {
        throw error;
    }
};
