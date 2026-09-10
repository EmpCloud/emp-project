import React from 'react'
import PermissionGroup from '@WORKFORCE_MODULES/permission/components/permissions'
const index = ({ startLoading, stopLoading }: Record<string, any>) => {
  return (
   <>
   <PermissionGroup {...{ startLoading, stopLoading }} />
   </>
  )
}
export default index