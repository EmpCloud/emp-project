import View from '@WORKFORCE_MODULES/admin/components/view'
import React from 'react'
const index = ({ startLoading, stopLoading }: Record<string, any>) => {
  return (
   <>
   <View {...{ startLoading, stopLoading }} />
   </>
  )
}
export default index;