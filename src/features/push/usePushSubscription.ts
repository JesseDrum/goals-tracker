import { useCallback, useEffect, useState } from 'react'
import { urlBase64ToUint8Array } from '../../lib/vapid'
import { removeSubscription, saveSubscription } from './pushApi'

export type PushPermissionState = 'unsupported' | 'default' | 'denied' | 'granted'

export function usePushSubscription() {
  const [permission, setPermission] = useState<PushPermissionState>(() => {
    if (typeof Notification === 'undefined') return 'unsupported'
    return Notification.permission as PushPermissionState
  })
  const [subscribed, setSubscribed] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (permission !== 'granted' || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((sub) => setSubscribed(!!sub))
  }, [permission])

  const subscribe = useCallback(async () => {
    setError(null)
    try {
      if (typeof Notification === 'undefined' || !('serviceWorker' in navigator)) {
        setPermission('unsupported')
        return
      }

      const result = await Notification.requestPermission()
      setPermission(result as PushPermissionState)
      if (result !== 'granted') return

      const registration = await navigator.serviceWorker.ready
      let subscription = await registration.pushManager.getSubscription()
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(import.meta.env.VITE_VAPID_PUBLIC_KEY),
        })
      }

      await saveSubscription(subscription)
      setSubscribed(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to enable notifications')
    }
  }, [])

  const unsubscribe = useCallback(async () => {
    setError(null)
    try {
      if (!('serviceWorker' in navigator)) return
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()
      if (subscription) {
        await removeSubscription(subscription.endpoint)
        await subscription.unsubscribe()
      }
      setSubscribed(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disable notifications')
    }
  }, [])

  return { permission, subscribed, error, subscribe, unsubscribe }
}
