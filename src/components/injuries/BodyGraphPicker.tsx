import { useMemo, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import Body, { ExtendedBodyPart } from 'react-native-body-highlighter'
import {
  AREA_FOR_GRAPH_SLUG,
  BodyArea,
  CENTER_LINE_AREAS,
  DISABLED_LIBRARY_SLUGS,
  Laterality,
  SLUG_FOR,
  resolveLaterality,
  selectionLabel,
} from '../../lib/injuries'
import OtherAreaPicker, { OtherPicked } from './OtherAreaPicker'
import BodyOverlay from './BodyOverlay'

type Side = 'front' | 'back'

export type BodySelection = { body_area: BodyArea; laterality: Laterality }

type Props = {
  value: BodySelection | null
  /**
   * Called whenever the selection changes. `notesSeed` is set only for the
   * "Something else" free-text path (body_area='other'); the parent form
   * uses it to pre-fill the Notes field.
   */
  onChange: (sel: BodySelection, notesSeed?: string) => void
}

const OXBLOOD = '#6B2737'

// The library renders its silhouette at width=200*scale, height=400*scale
// inside a 724x1448 viewBox. The overlay is handed the same box so the two
// layers register exactly — see BodyOverlay.
const GRAPH_SCALE = 1.15
const GRAPH_WIDTH = 200 * GRAPH_SCALE
const GRAPH_HEIGHT = 400 * GRAPH_SCALE
const SILHOUETTE_FILL = '#D6C9B6'
const SILHOUETTE_STROKE = '#A0907D'

export default function BodyGraphPicker({ value, onChange }: Props) {
  const [side, setSide] = useState<Side>('front')
  const [otherOpen, setOtherOpen] = useState(false)

  // Highlight the current selection through the library's own `data` prop,
  // but only when the selected area has a slug AND is one of the 13 we show
  // on the graph. Other-list selections show text confirmation only.
  const highlightData: ExtendedBodyPart[] = useMemo(() => {
    if (!value) return []
    const slug = SLUG_FOR[value.body_area]
    if (!slug) return []
    const bilateral = CENTER_LINE_AREAS.has(value.body_area) || value.laterality === 'bilateral'
    return [
      {
        slug,
        color: OXBLOOD,
        ...(bilateral ? {} : { side: value.laterality === 'left' ? ('left' as const) : ('right' as const) }),
      },
    ]
  }, [value])

  function handleLibraryTap(part: ExtendedBodyPart, tapSide?: 'left' | 'right') {
    if (!part.slug) return
    const area = AREA_FOR_GRAPH_SLUG[part.slug]
    // Taps on disabled parts shouldn't fire (lib honors disabledParts), but
    // guard anyway so an unexpected tap on a non-graph area is ignored rather
    // than silently setting a non-graph selection.
    if (!area) return
    onChange({ body_area: area, laterality: resolveLaterality(area, tapSide) })
  }

  function handleOtherPick(picked: OtherPicked) {
    onChange(
      { body_area: picked.body_area, laterality: picked.laterality },
      picked.notesSeed,
    )
  }

  const label = value ? selectionLabel(value.body_area, value.laterality) : null

  return (
    <View>
      {/* Front / Back toggle */}
      <View style={styles.toggleRow}>
        {(['front', 'back'] as const).map((s) => {
          const active = side === s
          return (
            <TouchableOpacity key={s} onPress={() => setSide(s)} style={styles.toggleTab}>
              <Text style={[styles.toggleText, active && styles.toggleTextActive]}>
                {s === 'front' ? 'Front' : 'Back'}
              </Text>
              <View style={[styles.toggleUnderline, active && styles.toggleUnderlineActive]} />
            </TouchableOpacity>
          )
        })}
      </View>

      {/* Silhouette */}
      <View style={styles.graphWrap}>
        <Body
          data={highlightData}
          side={side}
          scale={GRAPH_SCALE}
          gender="male"
          defaultFill={SILHOUETTE_FILL}
          defaultStroke={SILHOUETTE_STROKE}
          defaultStrokeWidth={0.5}
          border="none"
          disabledParts={DISABLED_LIBRARY_SLUGS}
          onBodyPartPress={handleLibraryTap}
        />

        {/* Extra tappable regions traced over the silhouette (arms, hips,
            lats, trapezius...). Absolutely positioned on top, so an overlay
            region wins any tap it shares with the library layer. */}
        <BodyOverlay
          view={side}
          width={GRAPH_WIDTH}
          height={GRAPH_HEIGHT}
          selected={value}
          onSelect={(body_area, laterality) => onChange({ body_area, laterality })}
        />
      </View>

      {/* Confirmation line */}
      <Text style={label ? styles.confirmText : styles.confirmPlaceholder}>
        {label ?? 'Tap where it hurts.'}
      </Text>

      {/* Other-areas entry point */}
      <TouchableOpacity onPress={() => setOtherOpen(true)} style={styles.otherButton}>
        <Text
          style={[
            styles.otherText,
            value && SLUG_FOR[value.body_area] === null && styles.otherTextSelected,
          ]}
        >
          None of these? Choose from more areas
        </Text>
      </TouchableOpacity>

      <OtherAreaPicker
        visible={otherOpen}
        onClose={() => setOtherOpen(false)}
        onPick={handleOtherPick}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  toggleRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 12 },
  toggleTab: { paddingHorizontal: 24, paddingVertical: 8, alignItems: 'center' },
  toggleText: { fontSize: 15, color: '#A0907D', fontWeight: '500' },
  toggleTextActive: { color: '#1F1A15' },
  toggleUnderline: { height: 2, marginTop: 6, width: 32, backgroundColor: 'transparent' },
  toggleUnderlineActive: { backgroundColor: '#6B2737' },

  graphWrap: {
    width: '100%',
    // Tall enough for the scaled silhouette so neither layer is clipped on
    // Android, and it anchors the absolutely-positioned overlay.
    height: GRAPH_HEIGHT,
    position: 'relative',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },

  confirmText: {
    marginTop: 16,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '500',
    color: '#1F1A15',
  },
  confirmPlaceholder: {
    marginTop: 16,
    textAlign: 'center',
    fontSize: 14,
    color: '#A0907D',
    fontStyle: 'italic',
  },

  otherButton: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 14, marginTop: 4 },
  otherText: { color: '#78685A', fontSize: 13, textDecorationLine: 'underline' },
  otherTextSelected: { color: '#6B2737', fontWeight: '500' },
})
