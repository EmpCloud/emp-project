import AssignRole from '@WORKFORCE_MODULES/members/components/assignRole'
import React from 'react'
const index = ({ startLoading, stopLoading }: Record<string, any>) => {
  return (
   <>
   <AssignRole {...{ startLoading, stopLoading }} />
   </>
  )
}
export default index