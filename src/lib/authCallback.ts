import * as Linking from 'expo-linking'
import * as WebBrowser from 'expo-web-browser'
import { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

// Web: when this page is the sign-in popup returning, hand the URL back to the
// window that opened it and close. Does nothing on native. It lives here because
// this module loads on every route, including the one the popup lands on.
WebBrowser.maybeCompleteAuthSession()

// Path Supabase redirects back to after the user clicks a confirmation or
// magic link. Built through createURL so it resolves to the right scheme in
// Expo Go, dev builds and production alike.
export const AUTH_CALLBACK_PATH = '/auth-callback'

export function authRedirectUrl(): string {
  return Linking.createURL(AUTH_CALLBACK_PATH)
}

// Supabase uses the implicit flow by default, which returns the tokens in the
// URL fragment. Some providers put them in the query string instead, so read
// both and let the fragment win.
function readParams(url: string): URLSearchParams {
  const withoutScheme = url.split('#')
  const fragment = withoutScheme.length > 1 ? withoutScheme.slice(1).join('#') : ''
  const query = withoutScheme[0].split('?')[1] ?? ''

  const params = new URLSearchParams(query)
  new URLSearchParams(fragment).forEach((value, key) => {
    params.set(key, value)
  })
  return params
}

/**
 * Turns a deep link opened from an auth email into a real session.
 * Returns null when the URL carries no auth tokens (any other deep link).
 */
export async function createSessionFromUrl(url: string): Promise<Session | null> {
  const params = readParams(url)

  const errorCode = params.get('error_code') ?? params.get('error')
  if (errorCode) {
    throw new Error(params.get('error_description') ?? errorCode)
  }

  const access_token = params.get('access_token')
  const refresh_token = params.get('refresh_token')
  if (!access_token || !refresh_token) return null

  const { data, error } = await supabase.auth.setSession({ access_token, refresh_token })
  if (error) throw error
  return data.session
}
