import EmpAdminLogin from '@WORKFORCE_MODULES/emp/Components/login';
import React from 'react';
const index = ({ startLoading, stopLoading }: Record<string, any>) => {
    return (
        <>
            <EmpAdminLogin {...{ startLoading, stopLoading }} />
        </>
    );
};
export default index;
