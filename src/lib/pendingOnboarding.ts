import AsyncStorage from '@react-native-async-storage/async-storage'
import { OnboardingData } from '../types/onboarding'

const KEY = 'pending_onboarding'

// How long a stashed set of answers stays usable. Past this the user is sent
// back through the questions rather than having stale numbers written for them.
const MAX_AGE_MS = 24 * 60 * 60 * 1000

type PendingOnboarding = {
  saved_at: string // ISO timestamp
  data: OnboardingData
}

/**
 * Stashes the 8 answers before the user leaves for the auth screen.
 *
 * OAuth cannot carry metadata through the provider round trip, so this is the
 * only way the answers survive a Google/Apple sign-up. The profile gate picks
 * them up once a session exists.
 */
export async function savePendingOnboarding(data: OnboardingData): Promise<void> {
  const payload: PendingOnboarding = { saved_at: new Date().toISOString(), data }
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(payload))
  } catch {
    // Losing the stash is survivable: the gate falls back to asking again.
  }
}

/** Reads the stash, dropping (and clearing) anything older than 24h or unparseable. */
export async function readPendingOnboarding(): Promise<OnboardingData | null> {
  let raw: string | null
  try {
    raw = await AsyncStorage.getItem(KEY)
  } catch {
    return null
  }
  if (!raw) return null

  let parsed: PendingOnboarding
  try {
    parsed = JSON.parse(raw) as PendingOnboarding
  } catch {
    await clearPendingOnboarding()
    return null
  }

  const savedAt = Date.parse(parsed?.saved_at ?? '')
  if (!parsed?.data || !isFinite(savedAt) || Date.now() - savedAt > MAX_AGE_MS) {
    await clearPendingOnboarding()
    return null
  }
  return parsed.data
}

export async function clearPendingOnboarding(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY)
  } catch {
    // Nothing to do; a stale entry expires on its own.
  }
}
