import { Alert } from 'react-native'

// react-native-web ships Alert.alert as a no-op, which would make every
// validation and error message in the app silently disappear in the browser.
Alert.alert = (title, message, buttons) => {
  const text = [title, message].filter(Boolean).join('\n\n')

  if (!buttons || buttons.length < 2) {
    window.alert(text)
    buttons?.[0]?.onPress?.()
    return
  }

  const cancel = buttons.find((button) => button.style === 'cancel')
  const confirm = buttons.find((button) => button !== cancel)
  if (window.confirm(text)) confirm?.onPress?.()
  else cancel?.onPress?.()
}
