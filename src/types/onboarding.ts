export type Goal = 'lose_weight' | 'maintain' | 'build_muscle'
export type Sex = 'male' | 'female' | 'prefer_not_to_say'
export type Experience = 'beginner' | 'intermediate' | 'advanced'
export type HeightUnit = 'cm' | 'ft_in'
export type WeightUnit = 'kg' | 'lbs'

// Everything collected in the pre-signup stepper. Lives in local state only;
// if the user quits before signing in it's lost. On first OTP sign-in it's
// attached verbatim to supabase.auth.signInWithOtp options.data.
export type OnboardingData = {
  date_of_birth: string            // YYYY-MM-DD
  goal: Goal
  sex: Sex | null                  // null = skipped
  height_cm: number                // always stored in cm regardless of input unit
  weight_kg: number                // always stored in kg regardless of input unit
  experience: Experience
  training_days_per_week: number   // 1..7
  display_name: string
}

export type PartialOnboarding = Partial<OnboardingData>
