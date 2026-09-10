import React from 'react'
import ClientCompany from "@WORKFORCE_MODULES/members/components/client"
const index = ({startLoading,stopLoading}: Record<string, any>) => {
  return (
    <>
   <ClientCompany {...{ startLoading, stopLoading }} />
   </>
  )
}

export default index