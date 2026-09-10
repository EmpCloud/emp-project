import { handleGoogleCallBack ,handleFacebookCallBack,handleTwitterCallBack } from '@HELPER/socialhelper';
import React from 'react'
import { useRouter} from 'next/router';
import { useEffect, useState } from 'react';
function Index() {
  const router = useRouter();
  const { code } = router.query;
  useEffect(() => {
    if (code && code !== '') {
      handleFacebookCallBack(code, router); 
    }
  }, [code, router]);
 return (
    <div>
      {/* {  handleGoogleCallBack({fullUrl})} */}
      Testing the facebook Auth Page
    </div>
  )
}

export default Index
