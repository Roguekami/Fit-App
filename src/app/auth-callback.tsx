import { Redirect } from 'expo-router'

// The OAuth/email deep link lands here. useAuth in the root layout reads the
// tokens off the URL and sets the session; this route just bounces to the app.
export default function AuthCallback() {
  return <Redirect href="/" />
}
