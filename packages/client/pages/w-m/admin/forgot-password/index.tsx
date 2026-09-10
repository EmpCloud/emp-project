import AdminForgetPassword from '@WORKFORCE_MODULES/admin/components/adminForgetPassword'
import React from 'react'
const index = ({ startLoading, stopLoading }: Record<string, any>) => {
  return (
   <>
   <AdminForgetPassword {...{ startLoading, stopLoading }} />
   </>
  )
}
export default index