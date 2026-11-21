// hooks/usePushNotifications.ts
import { useEffect } from 'react'
import * as Notifications from 'expo-notifications'
import { useRouter } from 'expo-router'
import { registerPushToken } from '@/lib/notifications'
import { SseEventType } from '@/types/common'

export function usePushNotifications(userId?: string) {
  const router = useRouter()
  const lastResponse = Notifications.useLastNotificationResponse()

  // Register the device token after login
  useEffect(() => {
    if (!userId) return
    registerPushToken().catch(() => {})
  }, [userId])

  // Handle taps, including the one that cold-started the app
  useEffect(() => {
    if (!lastResponse) return
    const { notification, actionIdentifier } = lastResponse
    const data = notification.request.content.data

    // Accept/Decline buttons are handled in the background task, so they shouldn't open a screen
    if (actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
      Notifications.clearLastNotificationResponse()
      return
    }

    if (data?.type === SseEventType.TRANSACTION_ADDED) router.push(`/groups/${data.groupId}`)
    if (data?.type === SseEventType.TRANSACTION_UPDATED) router.push(`/groups/${data.groupId}`)
    if (data?.type === SseEventType.TRANSACTION_DELETED) router.push(`/groups/${data.groupId}`)
    if (data?.type === SseEventType.FRIEND_REQUEST_RECEIVED) router.push('/friends/requests')
    if (data?.type === SseEventType.FRIEND_REQUEST_ACCEPTED) router.push('/friends')
    if (data?.type === SseEventType.GROUP_INVITE_RECEIVED) router.push('/groups/invites')
    if (data?.type === SseEventType.GROUP_INVITE_ACCEPTED) router.push(`/groups/${data.groupId}`)
    if (data?.type === SseEventType.GROUP_INVITE_REJECTED) router.push(`/groups/${data.groupId}`)
    if (data?.type === SseEventType.GROUP_JOINED) router.push(`/groups/${data.groupId}`)

    Notifications.clearLastNotificationResponse()
  }, [lastResponse, router])
}
