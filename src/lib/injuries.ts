import type { Slug } from 'react-native-body-highlighter'
import type { Database } from '../types/database.types'

export type BodyArea = Database['public']['Enums']['body_area']
export type Laterality = Database['public']['Enums']['laterality']
export type Severity = Database['public']['Enums']['severity']
export type InjuryStatus = Database['public']['Enums']['injury_status']

/**
 * Areas that live on the center line. Taps always resolve to 'bilateral';
 * the Other picker skips the L/R prompt for these.
 */
export const CENTER_LINE_AREAS = new Set<BodyArea>([
  'neck',
  'lower_back',
  'upper_back',
  'chest',
  'abs_core',
  'groin',
  'trapezius', // user spec: trapezius defaults bilateral
  'obliques',  // user spec: obliques could be either, defaulting bilateral
])

/**
 * Areas that require left/right/bilateral selection in the Other picker.
 * (On the graph itself, laterality is auto-set from which half was tapped.)
 */
export const PAIRED_AREAS = new Set<BodyArea>([
  'knee',
  'hip',
  'ankle',
  'foot',
  'shoulder',
  'elbow',
  'wrist',
  'hamstring',
  'calf',
  'shin',
  'biceps',
  'triceps',
  'forearm',
  'lats',
  'glutes',
  'quads',
  'hand',
])

/**
 * The areas tappable on the library silhouette itself. Anything the SVG
 * overlay owns is deliberately NOT here: this set drives disabledParts, so a
 * tap on e.g. biceps doesn't fire on the library layer underneath the overlay.
 */
export const GRAPH_TAPPABLE: BodyArea[] = [
  'knee',
  'chest',
  'shoulder',
  'hamstring',
  'calf',
  'lower_back',
  'upper_back',
  'neck',
  'abs_core',
  'foot',
  'ankle',
  'shin',
  'quads',
  // Reachable on the library layer only — the overlay has no glutes region,
  // and the Other list no longer carries it.
  'glutes',
]

/**
 * Areas offered inside the Other modal. Everything else is now reachable
 * directly: the library silhouette owns its own parts, and the SVG overlay
 * (bodyOverlayPaths.ts) owns biceps, triceps, forearm, elbow, wrist, hand,
 * hip, lats, trapezius and obliques. Only groin has no region on either
 * layer. The picker appends its own 'Something else' free-text row.
 */
export const OTHER_AREAS: BodyArea[] = ['groin']

/**
 * Our joint/muscle enum ↔ the library's slugs. Non-null entries are used both
 * for library-driven highlighting (via `data` on <Body>) and for routing taps
 * from onBodyPartPress back to our enum.
 *
 * Entries not in GRAPH_TAPPABLE still carry a slug when the library has one
 * (e.g. biceps → biceps) so a future expansion that wants to highlight an
 * Other-list selection on the figure can do it without touching this map.
 */
export const SLUG_FOR: Record<BodyArea, Slug | null> = {
  // Graph-tappable (13)
  knee: 'knees',
  chest: 'chest',
  shoulder: 'deltoids',
  hamstring: 'hamstring',
  calf: 'calves',
  lower_back: 'lower-back',
  upper_back: 'upper-back',
  neck: 'neck',
  abs_core: 'abs',
  foot: 'feet',
  ankle: 'ankles',
  shin: 'tibialis',
  quads: 'quadriceps',
  // Other list: library has clean slugs for these but we deliberately route
  // them through the Other modal.
  biceps: 'biceps',
  triceps: 'triceps',
  forearm: 'forearm',
  trapezius: 'trapezius',
  obliques: 'obliques',
  glutes: 'gluteal',
  hand: 'hands',
  // No library slug — Other list only, no graph presence.
  hip: null,
  elbow: null,
  wrist: null,
  groin: null,
  lats: null, // library has no lats slug (upper-back covers roughly)
  // Catch-all; no silhouette presence.
  other: null,
}

/**
 * Reverse lookup for library taps → our enum, limited to graph-tappable
 * areas. If a user somehow taps a muscle whose slug maps to an Other-list
 * area (shouldn't happen because of disabledParts, but defensive), we return
 * undefined and the picker ignores the tap.
 */
export const AREA_FOR_GRAPH_SLUG: Partial<Record<Slug, BodyArea>> = Object.fromEntries(
  GRAPH_TAPPABLE
    .map((area) => [SLUG_FOR[area], area] as const)
    .filter((p): p is readonly [Slug, BodyArea] => p[0] !== null),
) as Partial<Record<Slug, BodyArea>>

/**
 * Deliberately empty. It would be natural to disable the library parts the SVG
 * overlay owns (biceps, triceps, forearm, trapezius, obliques, hands), but the
 * library hardcodes `fill: "#EBEBE4"` for any slug in disabledParts and checks
 * that BEFORE per-part styles — so disabling a part paints it a pale grey patch
 * that cannot be overridden, making the overlay regions look visible.
 *
 * Taps on those parts are rejected by the AREA_FOR_GRAPH_SLUG guard in
 * BodyGraphPicker.handleLibraryTap instead, and the overlay sits above them
 * anyway, so behaviour is unchanged while the figure stays one flat colour.
 */
export const DISABLED_LIBRARY_SLUGS: Slug[] = []

/**
 * Display labels. Snake-case enum values yield "Lower back" via the generic
 * formatter; overrides live here for anything that doesn't read right that
 * way (abs_core → "Abs/core" rather than "Abs core").
 */
const LABEL_OVERRIDES: Partial<Record<BodyArea, string>> = {
  abs_core: 'Abs / core',
  lower_back: 'Lower back',
  upper_back: 'Upper back',
}

export function bodyAreaLabel(area: BodyArea): string {
  const override = LABEL_OVERRIDES[area]
  if (override) return override
  const spaced = area.replace(/_/g, ' ')
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

// Max characters shown for a free-text 'other' injury's notes on the list row.
// Longer notes read as an awkward paragraph in a card title; the detail screen
// shows the full value.
const OTHER_NOTES_MAX = 30

/**
 * "Left knee" / "Lower back" / "Other" (or the first line of notes for a
 * free-text 'other' injury). Omits laterality for bilateral and for 'other'.
 * Lowercases the body area when prefixed with a side so the sentence reads
 * naturally.
 *
 * Pass `notes` to let 'other' injuries show their description instead of the
 * enum label — e.g. a row with body_area='other' and notes='jaw pain' displays
 * as "Jaw pain" instead of "Other".
 */
export function selectionLabel(
  area: BodyArea,
  laterality: Laterality,
  notes?: string | null,
): string {
  if (area === 'other') {
    const trimmed = notes?.trim() ?? ''
    if (trimmed.length === 0) return 'Other'
    // Capitalize the first character; preserve the rest verbatim so a user's
    // intentional "left jaw" or "ACL" casing survives.
    const first = trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
    return first.length > OTHER_NOTES_MAX ? `${first.slice(0, OTHER_NOTES_MAX)}…` : first
  }
  if (laterality === 'bilateral' || CENTER_LINE_AREAS.has(area)) {
    return bodyAreaLabel(area)
  }
  const side = laterality === 'left' ? 'Left' : 'Right'
  return `${side} ${bodyAreaLabel(area).toLowerCase()}`
}

/**
 * Resolve the library's reported side ('left' | 'right' | undefined) and the
 * tapped area into our laterality enum. Center-line areas always resolve to
 * bilateral regardless of which half the tap landed on.
 */
export function resolveLaterality(area: BodyArea, side?: 'left' | 'right'): Laterality {
  if (CENTER_LINE_AREAS.has(area)) return 'bilateral'
  if (side === 'left') return 'left'
  if (side === 'right') return 'right'
  // Fallback: paired area, library returned no side (shouldn't happen for the
  // 13 graph areas since they're all handled above or come with a side).
  return 'bilateral'
}

/**
 * Maps an overlay SVG id prefix to our enum. The ids come from the Inkscape
 * source files, so the spellings are theirs, not ours — hence `hamstrings`
 * (plural) mapping onto the singular `hamstring` enum value.
 */
const OVERLAY_AREA_FOR_PREFIX: Record<string, BodyArea> = {
  biceps: 'biceps',
  triceps: 'triceps',
  forearm: 'forearm',
  elbow: 'elbow',
  wrist: 'wrist',
  hand: 'hand',
  hip: 'hip',
  lats: 'lats',
  trapezius: 'trapezius',
  obliques: 'obliques',
  hamstrings: 'hamstring',
}

/**
 * Parse an overlay region id ('biceps_left', 'trapezius') into a selection.
 * Laterality goes through resolveLaterality, so center-line areas collapse to
 * bilateral even when the id carries a side — obliques_left is drawn per side
 * but CENTER_LINE_AREAS lists obliques, so it resolves bilateral like the
 * Other picker already did. Returns null for an unrecognised id rather than
 * guessing, so a typo in the SVG surfaces as a dead region, not a wrong save.
 */
export function parseOverlayId(
  id: string,
): { body_area: BodyArea; laterality: Laterality } | null {
  const match = /^(.*?)_(left|right)$/.exec(id)
  const prefix = match ? match[1] : id
  const side = match ? (match[2] as 'left' | 'right') : undefined
  const area = OVERLAY_AREA_FOR_PREFIX[prefix]
  if (!area) return null
  return { body_area: area, laterality: resolveLaterality(area, side) }
}
