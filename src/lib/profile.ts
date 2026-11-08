import { supabase } from './supabase'
import { OnboardingData } from '../types/onboarding'
import type { Database } from '../types/database.types'

export type ProfileRow = Database['public']['Tables']['profiles']['Row']
type ProfileInsert = Database['public']['Tables']['profiles']['Insert']

// The columns onboarding fills: every one of the 8 answers has a home.
type OnboardingColumns = Pick<
  ProfileInsert,
  | 'date_of_birth'
  | 'goal'
  | 'sex'
  | 'height_cm'
  | 'current_weight_kg'
  | 'experience_level'
  | 'training_days_per_week'
  | 'display_name'
>

/** Maps the stepper's answers onto profile column names. */
function toColumns(data: OnboardingData): OnboardingColumns {
  return {
    date_of_birth: data.date_of_birth,
    goal: data.goal,
    // profiles.sex is male/female only; 'prefer_not_to_say' is stored as null.
    sex: data.sex === 'male' || data.sex === 'female' ? data.sex : null,
    height_cm: data.height_cm,
    current_weight_kg: data.weight_kg,
    experience_level: data.experience,
    training_days_per_week: data.training_days_per_week,
    display_name: data.display_name,
  }
}

/** The user's profile row, or null when the signup trigger never created one. */
export async function fetchProfile(userId: string): Promise<ProfileRow | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) throw error
  return data
}

/**
 * True when the profile cannot support the app yet: no row at all, or the two
 * fields the rest of the app assumes are present. date_of_birth doubles as the
 * 18+ record, so a profile without it has never passed the age gate.
 */
export function profileNeedsOnboarding(profile: ProfileRow | null): boolean {
  return !profile || !profile.date_of_birth || !profile.goal
}

/**
 * Folds stashed pre-signup answers into the profile without clobbering
 * anything already set — a returning user who signed in on a device with an
 * abandoned stash keeps their real data.
 */
export async function applyPendingOnboarding(
  userId: string,
  profile: ProfileRow | null,
  data: OnboardingData,
): Promise<ProfileRow> {
  const columns = toColumns(data)

  if (!profile) {
    const { data: inserted, error } = await supabase
      .from('profiles')
      .insert({ id: userId, ...columns })
      .select('*')
      .single()
    if (error) throw error
    return inserted
  }

  const patch: Partial<OnboardingColumns> = {}
  for (const key of Object.keys(columns) as (keyof OnboardingColumns)[]) {
    if (profile[key] == null) {
      // Narrowing per-key here would need a mapped-type dance for no gain:
      // toColumns already produced column-correct values.
      ;(patch as Record<string, unknown>)[key] = columns[key]
    }
  }
  if (Object.keys(patch).length === 0) return profile

  const { data: updated, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select('*')
    .single()
  if (error) throw error
  return updated
}

/**
 * Writes answers collected after sign-in. Upsert rather than update because
 * an OAuth signup may have no profile row yet.
 */
export async function saveOnboardingToProfile(userId: string, data: OnboardingData): Promise<ProfileRow> {
  const { data: saved, error } = await supabase
    .from('profiles')
    .upsert({ id: userId, ...toColumns(data) })
    .select('*')
    .single()
  if (error) throw error
  return saved
}
