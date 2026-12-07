import { useEffect, useState } from 'react'
import { Platform } from 'react-native'
import { FontDisplay, useFonts } from 'expo-font'

// Static Archivo instances (OFL, see assets/fonts/OFL.txt). Each weight and
// width is its own family, so styles never set fontWeight alongside these.
const fontAssets = {
  'Archivo-Regular': { uri: require('../../assets/fonts/Archivo-Regular.ttf'), display: FontDisplay.SWAP },
  'Archivo-Medium': { uri: require('../../assets/fonts/Archivo-Medium.ttf'), display: FontDisplay.SWAP },
  'ArchivoCondensed-Regular': { uri: require('../../assets/fonts/ArchivoCondensed-Regular.ttf'), display: FontDisplay.SWAP },
  'ArchivoCondensed-Medium': { uri: require('../../assets/fonts/ArchivoCondensed-Medium.ttf'), display: FontDisplay.SWAP },
}

const FONT_TIMEOUT_MS = 3000

// On web the size-adjusted fallbacks declared in public/index.html stand in
// until Archivo arrives.
function family(name: keyof typeof fontAssets): string {
  if (Platform.OS !== 'web') return name
  const fallbacks = name.startsWith('ArchivoCondensed')
    ? 'ArchivoCondensedFallback, ArchivoCondensedWideFallback'
    : 'ArchivoFallback'
  return `${name}, ${fallbacks}, sans-serif`
}

export const fonts = {
  regular: family('Archivo-Regular'),
  medium: family('Archivo-Medium'),
  condensedRegular: family('ArchivoCondensed-Regular'),
  condensedMedium: family('ArchivoCondensed-Medium'),
}

/** True once Archivo has loaded or failed, or after 3 s on the fallback. */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts(fontAssets)
  const [timedOut, setTimedOut] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), FONT_TIMEOUT_MS)
    return () => clearTimeout(timer)
  }, [])

  return loaded || error != null || timedOut
}
