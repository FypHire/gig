'use client'

import { useEffect, useMemo } from 'react'
import { useAuthInfo } from '@propelauth/react'
import { useUserStore } from '../stores/userStore'

export default function UserStoreInitializer() {
  const authInfo = useAuthInfo()
  const { _setAuthUser, _setLoading } = useUserStore()

  const { loading, isLoggedIn, authUser } = useMemo(() => {
    const isLoggedIn = 'isLoggedIn' in authInfo ? authInfo.isLoggedIn : false
    const authUser = 'user' in authInfo ? authInfo.user : null
    return { loading: authInfo.loading, isLoggedIn, authUser }
  }, [
    authInfo.loading,
    'isLoggedIn' in authInfo ? authInfo.isLoggedIn : false,
    'user' in authInfo ? (authInfo as any).user?.email : null,
  ])

  useEffect(() => {
    if (loading) {
      _setLoading(true)
      return
    }

    if (!isLoggedIn || !authUser) {
      useUserStore.getState()._resetOnLogout()
      return
    }

    _setAuthUser({ userId: authUser.userId, email: authUser.email })
  }, [loading, isLoggedIn, authUser?.email])

  return null
}
