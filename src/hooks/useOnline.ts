import { useNetworkState } from 'expo-network'

/** False only when the device is known to be offline. Web: useOnline.web.ts. */
export function useOnline(): boolean {
  const { isConnected, isInternetReachable } = useNetworkState()
  return isConnected !== false && isInternetReachable !== false
}
