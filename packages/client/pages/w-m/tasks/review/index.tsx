import React from 'react'
import dynamic from 'next/dynamic'

const Dashboard = dynamic(() => import('../../../../src/trelloBoard/Home/Dashboard'), {
  ssr: false,
  loading: () => <div className='h-64' />,
});
const index = ({startLoading, stopLoading }: Record<string, any>) => {
  return (
   <>
   {/* <TaskReview   {...{startLoading, stopLoading }}  /> */}
   <Dashboard />

   </>
  )
}
export default index
