import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Share, SquarePlus } from 'lucide-react-native'
import { logError } from '../../lib/errors'
import { fonts } from '../../theme/fonts'
import { colors } from '../../theme/tokens'
import { type } from '../../theme/type'
import Button from '../ui/Button'
import Sheet from '../ui/Sheet'

const SHOWN_KEY = 'install_guide_shown_at'
const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const APPEAR_AFTER_MS = 1500

/** Safari on an iPhone, in a browser tab rather than the installed app. */
function canGuide(): boolean {
  const agent = navigator.userAgent
  const iPhone = /iPhone|iPod/.test(agent)
  // Chrome, Firefox, Edge, Opera and in-app browsers are not Safari.
  const safari = /Version\/.*Safari\//.test(agent) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(agent)
  const installed =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iPhone && safari && !installed
}

export default function InstallGuide() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!canGuide()) return
    let timer: ReturnType<typeof setTimeout> | undefined
    let active = true

    AsyncStorage.getItem(SHOWN_KEY)
      .then((shownAt) => {
        if (!active || (shownAt && Date.now() - Number(shownAt) < WEEK_MS)) return
        timer = setTimeout(() => {
          setVisible(true)
          // Stamped on show, so closing the tab counts as "Not now" too.
          AsyncStorage.setItem(SHOWN_KEY, String(Date.now())).catch((err) => logError('[install] save failed', err))
        }, APPEAR_AFTER_MS)
      })
      .catch((err) => logError('[install] read failed', err))

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  return (
    <Sheet visible={visible} onClose={() => setVisible(false)}>
      <Text accessibilityRole="header" style={styles.title}>
        Install FitApp on your home screen
      </Text>
      <View style={styles.step}>
        <Share size={22} color={colors.accent} />
        <Text style={[type.body, styles.stepText]}>Tap the share button in Safari</Text>
      </View>
      <View style={styles.step}>
        <SquarePlus size={22} color={colors.accent} />
        <Text style={[type.body, styles.stepText]}>Choose Add to Home Screen, then tap Add</Text>
      </View>
      <Button label="Not now" variant="secondary" onPress={() => setVisible(false)} style={styles.button} />
    </Sheet>
  )
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 24, color: colors.text, marginBottom: 12 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  stepText: { flex: 1 },
  button: { marginTop: 16 },
})
