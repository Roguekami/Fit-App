import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native'
import DateField from '../../components/DateField'
import ProgressBar from '../../components/onboarding/ProgressBar'
import OptionCard from '../../components/onboarding/OptionCard'
import UnitToggle from '../../components/onboarding/UnitToggle'
import AgeGateErrorScreen from './AgeGateErrorScreen'
import { parseIsoDate, calculateAge } from '../../lib/date'
import { describeError, logError } from '../../lib/errors'
import { savePendingOnboarding } from '../../lib/pendingOnboarding'
import { useSubmitLock } from '../../hooks/useSubmitLock'
import {
  Goal,
  Sex,
  Experience,
  HeightUnit,
  WeightUnit,
  OnboardingData,
} from '../../types/onboarding'

// 'pre-auth'  the original flow: answers are stashed locally, then the user
//             signs in and the profile gate writes them to the profile.
// 'post-auth' the gate found an incomplete profile after sign-in, so the same
//             questions run with the answers saved straight to profiles.
export type QuestionsMode = 'pre-auth' | 'post-auth'

type Props = {
  mode?: QuestionsMode
  onBack?: () => void
  onComplete: (data: OnboardingData) => void | Promise<void>
  /** post-auth only: the DOB answered was under 18. */
  onUnderage?: () => void
}

const TOTAL_STEPS = 8

export default function ProfileQuestionsScreen({
  mode = 'pre-auth',
  onBack,
  onComplete,
  onUnderage,
}: Props) {
  const [step, setStep] = useState(1)
  const [blocked, setBlocked] = useState(false)
  const { submitting, run } = useSubmitLock()

  // Answers. All optional until submit; validation per step gates Continue.
  const [dob, setDob] = useState('')
  const [goal, setGoal] = useState<Goal | null>(null)
  const [sex, setSex] = useState<Sex | null>(null)
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm')
  const [heightCm, setHeightCm] = useState('')
  const [heightFt, setHeightFt] = useState('')
  const [heightIn, setHeightIn] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const [weight, setWeight] = useState('')
  const [experience, setExperience] = useState<Experience | null>(null)
  const [daysPerWeek, setDaysPerWeek] = useState<number | null>(null)
  const [displayName, setDisplayName] = useState('')

  if (blocked) return <AgeGateErrorScreen />

  function goBack() {
    // In post-auth mode step 1 has no back button, so there is no way out to
    // Home until the profile is complete.
    if (step === 1) onBack?.()
    else setStep(step - 1)
  }

  function canContinue(): boolean {
    switch (step) {
      case 1: {
        const parsed = parseIsoDate(dob)
        return !!parsed && calculateAge(parsed) >= 0
      }
      case 2: return goal !== null
      case 3: return sex !== null
      case 4: return parseHeightCm() > 0
      case 5: return parseWeightKg() > 0
      case 6: return experience !== null
      case 7: return daysPerWeek !== null
      case 8: return displayName.trim().length > 0
      default: return false
    }
  }

  function parseHeightCm(): number {
    if (heightUnit === 'cm') {
      const n = parseFloat(heightCm)
      return isFinite(n) ? n : 0
    }
    const ft = parseFloat(heightFt) || 0
    const inches = parseFloat(heightIn) || 0
    return (ft * 12 + inches) * 2.54
  }

  function parseWeightKg(): number {
    const n = parseFloat(weight)
    if (!isFinite(n) || n <= 0) return 0
    return weightUnit === 'kg' ? n : n * 0.45359237
  }

  function goNext() {
    if (step === 1) {
      const parsed = parseIsoDate(dob)
      if (!parsed) return
      if (calculateAge(parsed) < 18) {
        setBlocked(true)
        // Pre-auth there is no account yet; post-auth the gate signs the
        // already-authenticated user out.
        if (mode === 'post-auth') onUnderage?.()
        return
      }
    }
    if (step < TOTAL_STEPS) {
      setStep(step + 1)
      return
    }
    // Final submit.
    void submit()
  }

  async function submit() {
    const data: OnboardingData = {
      date_of_birth: dob,
      goal: goal!,
      sex: sex === 'prefer_not_to_say' ? null : sex,
      height_cm: Math.round(parseHeightCm() * 10) / 10,
      weight_kg: Math.round(parseWeightKg() * 10) / 10,
      experience: experience!,
      training_days_per_week: daysPerWeek!,
      display_name: displayName.trim(),
    }

    await run(async () => {
      try {
        // Pre-auth: persist before leaving for the auth screen, so the answers
        // survive an OAuth round trip (which cannot carry metadata) and an app
        // restart mid-sign-in.
        if (mode === 'pre-auth') await savePendingOnboarding(data)
        await onComplete(data)
      } catch (err) {
        // PostgrestError is a plain object, not an Error, so String(err) would
        // show "[object Object]" and hide the only useful part.
        logError('[onboarding] save failed', err)
        Alert.alert('Could not save', describeError(err))
      }
    })
  }

  const continueLabel =
    step < TOTAL_STEPS ? 'Continue' : mode === 'post-auth' ? 'Finish' : 'Create account'

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        {step > 1 && (
          <TouchableOpacity onPress={goBack} style={styles.backBtn}>
            <Text style={styles.backArrow}>{'←'}</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ProgressBar step={step} total={TOTAL_STEPS} />
        {renderStep()}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.cta, (!canContinue() || submitting) && styles.ctaDisabled]}
          disabled={!canContinue() || submitting}
          onPress={goNext}
          activeOpacity={0.85}
        >
          <Text style={styles.ctaText}>{continueLabel}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )

  function renderStep() {
    switch (step) {
      case 1:
        return (
          <>
            <Text style={styles.question}>When were you born?</Text>
            <Text style={styles.helper}>You must be 18 or older to use FitApp.</Text>
            <DateField value={dob} onChange={setDob} />
          </>
        )
      case 2:
        return (
          <>
            <Text style={styles.question}>What is your primary goal?</Text>
            <OptionCard label="Lose weight" selected={goal === 'lose_weight'} onPress={() => setGoal('lose_weight')} />
            <OptionCard label="Maintain weight" selected={goal === 'maintain'} onPress={() => setGoal('maintain')} />
            <OptionCard label="Build muscle" selected={goal === 'build_muscle'} onPress={() => setGoal('build_muscle')} />
          </>
        )
      case 3:
        return (
          <>
            <Text style={styles.question}>What is your sex?</Text>
            <Text style={styles.helper}>
              Used to calculate your calorie target. You can skip this and we will use a generic estimate.
            </Text>
            <OptionCard label="Male" selected={sex === 'male'} onPress={() => setSex('male')} />
            <OptionCard label="Female" selected={sex === 'female'} onPress={() => setSex('female')} />
            <OptionCard label="Prefer not to say" selected={sex === 'prefer_not_to_say'} onPress={() => setSex('prefer_not_to_say')} />
          </>
        )
      case 4:
        return (
          <>
            <Text style={styles.question}>How tall are you?</Text>
            <View style={styles.unitWrap}>
              <UnitToggle
                value={heightUnit}
                options={[{ value: 'cm', label: 'cm' }, { value: 'ft_in', label: 'ft + in' }]}
                onChange={setHeightUnit}
              />
            </View>
            {heightUnit === 'cm' ? (
              <TextInput
                style={styles.bigInput}
                value={heightCm}
                onChangeText={setHeightCm}
                keyboardType="numeric"
                placeholder="170"
                placeholderTextColor="#A0907D"
              />
            ) : (
              <View style={styles.pairRow}>
                <TextInput
                  style={[styles.bigInput, styles.pairInput]}
                  value={heightFt}
                  onChangeText={setHeightFt}
                  keyboardType="numeric"
                  placeholder="ft"
                  placeholderTextColor="#A0907D"
                />
                <TextInput
                  style={[styles.bigInput, styles.pairInput]}
                  value={heightIn}
                  onChangeText={setHeightIn}
                  keyboardType="numeric"
                  placeholder="in"
                  placeholderTextColor="#A0907D"
                />
              </View>
            )}
          </>
        )
      case 5:
        return (
          <>
            <Text style={styles.question}>What is your current weight?</Text>
            <Text style={styles.helper}>You can update this anytime.</Text>
            <View style={styles.unitWrap}>
              <UnitToggle
                value={weightUnit}
                options={[{ value: 'kg', label: 'kg' }, { value: 'lbs', label: 'lbs' }]}
                onChange={setWeightUnit}
              />
            </View>
            <TextInput
              style={styles.bigInput}
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
              placeholder={weightUnit === 'kg' ? '70' : '154'}
              placeholderTextColor="#A0907D"
            />
          </>
        )
      case 6:
        return (
          <>
            <Text style={styles.question}>How long have you been training?</Text>
            <OptionCard
              label="Just starting"
              helper="Less than 6 months"
              selected={experience === 'beginner'}
              onPress={() => setExperience('beginner')}
            />
            <OptionCard
              label="Been at it a while"
              helper="6 months to 2 years"
              selected={experience === 'intermediate'}
              onPress={() => setExperience('intermediate')}
            />
            <OptionCard
              label="Experienced"
              helper="2+ years"
              selected={experience === 'advanced'}
              onPress={() => setExperience('advanced')}
            />
          </>
        )
      case 7:
        return (
          <>
            <Text style={styles.question}>How many days a week do you train?</Text>
            <Text style={styles.helper}>This helps us suggest the right plan length.</Text>
            <View style={styles.chipRow}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => {
                const selected = daysPerWeek === n
                return (
                  <TouchableOpacity
                    key={n}
                    style={[styles.dayChip, selected && styles.dayChipSelected]}
                    onPress={() => setDaysPerWeek(n)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.dayChipText, selected && styles.dayChipTextSelected]}>{n}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          </>
        )
      case 8:
        return (
          <>
            <Text style={styles.question}>What should we call you?</Text>
            <Text style={styles.helper}>This is what your accountability group sees.</Text>
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Your display name"
              placeholderTextColor="#A0907D"
              autoCapitalize="words"
              autoCorrect={false}
            />
          </>
        )
      default:
        return null
    }
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2EDE4' },
  header: { height: 56, paddingHorizontal: 20, justifyContent: 'center', paddingTop: 40 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FBF7EF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E8DFD0' },
  backArrow: { color: '#1F1A15', fontSize: 20 },
  scroll: { paddingHorizontal: 32, paddingTop: 16, paddingBottom: 24 },
  question: { fontSize: 24, fontWeight: '500', color: '#1F1A15', marginBottom: 10, lineHeight: 32 },
  helper: { fontSize: 14, color: '#78685A', marginBottom: 20, lineHeight: 20 },
  input: { backgroundColor: '#FBF7EF', borderRadius: 12, padding: 16, fontSize: 16, color: '#1F1A15', borderWidth: 1, borderColor: '#E8DFD0' },
  bigInput: {
    backgroundColor: '#FBF7EF', borderRadius: 12, padding: 20, fontSize: 28, color: '#1F1A15',
    textAlign: 'center', fontWeight: '500', borderWidth: 1, borderColor: '#E8DFD0',
  },
  unitWrap: { marginBottom: 16 },
  pairRow: { flexDirection: 'row', gap: 12 },
  pairInput: { flex: 1 },
  chipRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayChip: {
    width: 40, height: 48, borderRadius: 12, backgroundColor: '#FBF7EF',
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E8DFD0',
  },
  dayChipSelected: { backgroundColor: '#6B2737', borderColor: '#6B2737' },
  dayChipText: { fontSize: 16, fontWeight: '500', color: '#1F1A15' },
  dayChipTextSelected: { color: '#F2EDE4' },
  footer: { paddingHorizontal: 32, paddingBottom: 40, paddingTop: 12 },
  cta: { backgroundColor: '#6B2737', borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  ctaDisabled: { opacity: 0.5 },
  ctaText: { color: '#F2EDE4', fontSize: 16, fontWeight: '500' },
})
