import { useSafeAreaInsets } from 'react-native-safe-area-context'

export const NAV_HEIGHT = 56

/** Distance of the floating nav and Quick log button from the screen bottom. */
export function useNavBottom(): number {
  const insets = useSafeAreaInsets()
  return Math.max(20, insets.bottom + 8)
}

/** Bottom padding a tab screen needs so its content can scroll clear of the nav. */
export function useNavClearance(): number {
  return useNavBottom() + NAV_HEIGHT + 16
}
