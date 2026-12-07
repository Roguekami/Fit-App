import { createElement } from 'react'
import { StyleSheet, Text, type TextProps } from 'react-native'
import { fonts } from './fonts'
import { colors } from './tokens'

export const type = StyleSheet.create({
  // Display sizes: condensed medium with tight tracking. No fixed heights.
  hero: { fontFamily: fonts.condensedMedium, fontSize: 104, lineHeight: 108, letterSpacing: -2, color: colors.text },
  pageTitle: { fontFamily: fonts.condensedMedium, fontSize: 40, lineHeight: 44, letterSpacing: -0.8, color: colors.text },
  screenTitle: { fontFamily: fonts.condensedMedium, fontSize: 32, lineHeight: 36, letterSpacing: -0.6, color: colors.text },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.text },
  secondary: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16, color: colors.textSecondary },
  rowTitle: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 22, color: colors.text },
  label: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 20, color: colors.text },
})

const DISPLAY = { hero: type.hero, page: type.pageTitle, screen: type.screenTitle }

export function Display({ size = 'page', style, ...props }: TextProps & { size?: keyof typeof DISPLAY }) {
  return createElement(Text, { accessibilityRole: 'header', ...props, style: [DISPLAY[size], style] })
}

export function Body({ style, ...props }: TextProps) {
  return createElement(Text, { ...props, style: [type.body, style] })
}

export function Secondary({ style, ...props }: TextProps) {
  return createElement(Text, { ...props, style: [type.secondary, style] })
}

export function Caption({ style, ...props }: TextProps) {
  return createElement(Text, { ...props, style: [type.caption, style] })
}
