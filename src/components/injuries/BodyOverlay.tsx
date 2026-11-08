import { useMemo } from 'react'
import { View, StyleSheet, GestureResponderEvent } from 'react-native'
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg'
import {
  BACK_OVERLAY_REGIONS,
  FRONT_OVERLAY_REGIONS,
  OVERLAY_VIEWBOX,
  SILHOUETTE_BACK_D,
  SILHOUETTE_FRONT_D,
} from '../../lib/bodyOverlayPaths'
import { BodyArea, Laterality, parseOverlayId } from '../../lib/injuries'

type Props = {
  view: 'front' | 'back'
  /**
   * Must match the library silhouette's rendered box exactly. The library uses
   * width=200*scale, height=400*scale with a 724x1448 viewBox; since our source
   * SVGs share that viewBox and aspect ratio, identical width/height makes the
   * two layers register without any manual nudging.
   */
  width: number
  height: number
  selected: { body_area: BodyArea; laterality: Laterality } | null
  onSelect: (area: BodyArea, laterality: Laterality) => void
}

const SELECTED_FILL = 'rgba(107,39,55,0.4)'
// Transparent, NOT 'none': a path with fill="none" is not hit-tested, so the
// region would be invisible *and* untappable.
const IDLE_FILL = 'transparent'

// The traced regions are rough blocks rather than true muscle contours, so an
// unclipped highlight spills into the empty space beside the body. Clipping the
// group to the drawn silhouette keeps every fill inside the figure.
//
// This also shrinks the tap target on Android: GroupView.hitTest checks the
// group's clip region and returns -1 before consulting any child, so a tap on
// the part of a region that lies outside the body is discarded.
const CLIP_ID = 'bodyOverlayClip'

export default function BodyOverlay({ view, width, height, selected, onSelect }: Props) {
  // Parse ids once per view rather than on every render/press.
  const regions = useMemo(() => {
    const source = view === 'front' ? FRONT_OVERLAY_REGIONS : BACK_OVERLAY_REGIONS
    return source.flatMap((region) => {
      const parsed = parseOverlayId(region.id)
      return parsed ? [{ ...region, ...parsed }] : []
    })
  }, [view])

  return (
    // box-none: this layer and the Svg never swallow a tap themselves, so taps
    // that miss every drawn region fall through to the library silhouette below.
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, styles.center]}>
      <Svg
        width={width}
        height={height}
        viewBox={OVERLAY_VIEWBOX}
        pointerEvents="box-none"
      >
        <Defs>
          {/* Never painted — it only defines where the group may draw. */}
          <ClipPath id={CLIP_ID}>
            <Path d={view === 'front' ? SILHOUETTE_FRONT_D : SILHOUETTE_BACK_D} />
          </ClipPath>
        </Defs>

        <G clipPath={`url(#${CLIP_ID})`}>
          {regions.map((region) => {
            const isSelected =
              selected !== null &&
              selected.body_area === region.body_area &&
              (selected.laterality === region.laterality ||
                selected.laterality === 'bilateral' ||
                region.laterality === 'bilateral')

            return (
              <Path
                key={region.id}
                d={region.d}
                fill={isSelected ? SELECTED_FILL : IDLE_FILL}
                // Always explicit: an inherited or default stroke would outline
                // every region on the figure.
                stroke="none"
                strokeWidth={0}
                onPress={(event: GestureResponderEvent) => {
                  // The overlay sits above the library silhouette and wins any
                  // tap they both cover (e.g. biceps overlay over the library's
                  // deltoid/arm geometry).
                  event.stopPropagation()
                  onSelect(region.body_area, region.laterality)
                }}
              />
            )
          })}
        </G>
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
})
