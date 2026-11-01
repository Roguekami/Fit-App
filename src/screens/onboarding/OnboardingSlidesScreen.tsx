import { useRef, useState, type ComponentRef } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native'

type Props = {
  onGetStarted: () => void
  onHaveAccount: () => void
}

type Slide = {
  headline: string
  subtitle: string
  cards: { label: string; sub?: string; flagged?: boolean }[]
}

const SLIDES: Slide[] = [
  {
    headline: 'Train smart, not around injuries.',
    subtitle: 'Flag what hurts, we handle the swaps.',
    cards: [
      { label: 'Squat' },
      { label: 'Bench press' },
      { label: 'Deadlift', flagged: true },
    ],
  },
  {
    headline: 'Log the food you actually eat.',
    subtitle: 'Jollof, egusi, amala, in portions you recognise.',
    cards: [
      { label: 'Jollof rice', sub: '1 cup' },
      { label: 'Egusi soup', sub: '1 ladle' },
      { label: 'Amala', sub: '1 wrap' },
    ],
  },
  {
    headline: 'Small groups that keep you going.',
    subtitle: 'Up to 10 people. Real accountability, not noise.',
    cards: [
      { label: 'The Lagos Crew', sub: '7 members' },
      { label: 'Morning Warriors', sub: '4 members' },
      { label: 'Abuja Lifters', sub: '9 members' },
    ],
  },
  {
    headline: 'Fast with real safeguards.',
    subtitle: 'Supported types, screening, end fast anytime.',
    cards: [
      { label: '16:8', sub: 'Intermittent' },
      { label: '18:6', sub: 'Intermittent' },
      { label: 'OMAD', sub: 'One meal a day' },
    ],
  },
  {
    headline: 'Build habits that stick.',
    subtitle: 'Daily check-ins, streaks that pause when you need to rest.',
    cards: [
      { label: 'Hit protein', sub: '12 day streak' },
      { label: 'Train', sub: '7 day streak' },
      { label: 'Water', sub: '3 day streak' },
    ],
  },
  {
    headline: 'One thing today.',
    subtitle: 'A small goal in your own words. No streak, no pressure.',
    cards: [
      { label: 'Stretch after work' },
      { label: 'Walk 30 minutes' },
      { label: 'Hit 120g protein' },
    ],
  },
]

const { width } = Dimensions.get('window')

export default function OnboardingSlidesScreen({ onGetStarted, onHaveAccount }: Props) {
  const [index, setIndex] = useState(0)
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)

  function handleScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(e.nativeEvent.contentOffset.x / width)
    if (next !== index) setIndex(next)
  }

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>FitApp</Text>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scroll}
      >
        {SLIDES.map((slide, i) => (
          <View key={i} style={[styles.slide, { width }]}>
            <View style={styles.cardStack}>
              {slide.cards.map((c, j) => (
                <View key={j} style={styles.card}>
                  <Text style={styles.cardLabel}>{c.label}</Text>
                  {c.sub && <Text style={styles.cardSub}>{c.sub}</Text>}
                  {c.flagged && <View style={styles.flagDot} />}
                </View>
              ))}
            </View>

            <View style={styles.copy}>
              <Text style={styles.headline}>{slide.headline}</Text>
              <Text style={styles.subtitle}>{slide.subtitle}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.cta} onPress={onGetStarted} activeOpacity={0.85}>
          <Text style={styles.ctaText}>Get started</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onHaveAccount} style={styles.link}>
          <Text style={styles.linkText}>I already have an account</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2EDE4', paddingTop: 60 },
  brand: { fontSize: 20, fontWeight: '500', color: '#6B2737', textAlign: 'center', letterSpacing: 1, marginBottom: 24 },
  scroll: { flex: 1 },
  slide: { flex: 1, paddingHorizontal: 32, justifyContent: 'space-between' },
  cardStack: { marginTop: 20 },
  card: {
    backgroundColor: '#FBF7EF',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8DFD0',
    position: 'relative',
  },
  cardLabel: { fontSize: 17, fontWeight: '500', color: '#1F1A15' },
  cardSub: { fontSize: 13, color: '#78685A', marginTop: 4 },
  flagDot: {
    position: 'absolute', top: 20, right: 20,
    width: 10, height: 10, borderRadius: 5, backgroundColor: '#E89A2B',
  },
  copy: { marginBottom: 24 },
  headline: { fontSize: 28, fontWeight: '500', color: '#1F1A15', lineHeight: 36, marginBottom: 10 },
  subtitle: { fontSize: 15, color: '#78685A', lineHeight: 22 },
  dots: { flexDirection: 'row', justifyContent: 'center', paddingVertical: 16 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E8DFD0', marginHorizontal: 4 },
  dotActive: { backgroundColor: '#6B2737' },
  footer: { paddingHorizontal: 32, paddingBottom: 40 },
  cta: { backgroundColor: '#6B2737', borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  ctaText: { color: '#F2EDE4', fontSize: 16, fontWeight: '500' },
  link: { alignItems: 'center', paddingVertical: 16 },
  linkText: { color: '#78685A', fontSize: 14 },
})
