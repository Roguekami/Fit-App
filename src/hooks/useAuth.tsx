import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import * as Linking from 'expo-linking'
import { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { createSessionFromUrl } from '../lib/authCallback'

type AuthState = {
  session: Session | null
  loading: boolean
  callbackError: string | null
}

const AuthContext = createContext<AuthState>({ session: null, loading: true, callbackError: null })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [callbackError, setCallbackError] = useState<string | null>(null)

  // URL that opened the app, including the link from a confirmation email.
  const url = Linking.useLinkingURL()

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        setSession(session)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!url) return
    // setSession fires onAuthStateChange, so the subscription above picks the
    // new session up; we only need to surface failures here.
    createSessionFromUrl(url)
      .then(() => setCallbackError(null))
      .catch((error: unknown) => {
        setCallbackError(error instanceof Error ? error.message : 'Could not complete sign in.')
      })
  }, [url])

  return <AuthContext.Provider value={{ session, loading, callbackError }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
