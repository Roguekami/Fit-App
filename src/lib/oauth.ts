import * as WebBrowser from 'expo-web-browser'
import { Provider } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { authRedirectUrl, createSessionFromUrl } from './authCallback'

/**
 * Runs a browser-based OAuth sign-in.
 *
 * On native, signInWithOAuth only BUILDS the authorization URL — it opens
 * nothing. We open it ourselves and let openAuthSessionAsync hand the redirect
 * back, which means the session is captured by the browser rather than relying
 * on the OS to deliver a deep link.
 */
export async function signInWithProvider(provider: Provider) {
  const redirectTo = authRedirectUrl()

  if (__DEV__) {
    // The exact string that must be on Supabase's Redirect URLs allow list.
    console.log(`[oauth] redirectTo = ${redirectTo}`)
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo, skipBrowserRedirect: true },
  })
  if (error) throw error
  if (!data?.url) throw new Error('Supabase returned no authorization URL.')

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo)

  // 'cancel' = user backed out, 'dismiss' = browser closed programmatically.
  // Neither is an error worth surfacing.
  if (result.type !== 'success') return null

  const session = await createSessionFromUrl(result.url)
  if (!session) throw new Error('Sign-in finished but no session came back.')
  return session
}
