import { View } from 'react-native'
import { format } from 'date-fns'
import { LockIcon } from 'lucide-react-native'

import { cn } from '@/lib/utils'

import type { Group } from '@/types/group'

import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { Empty } from '@/components/ui/empty'

const LOCKED_LABEL = 'This group is locked'

// Holds the place of a button a locked group no longer offers, so the layout doesn't shift
export function LockedIcon({ className }: { className?: string }) {
  return (
    <View
      accessible
      role='img'
      accessibilityLabel={LOCKED_LABEL}
      className={cn(
        'border-border size-11 items-center justify-center rounded-sm border',
        className
      )}
    >
      <Icon as={LockIcon} className='text-muted-foreground size-4' />
    </View>
  )
}

// One line under the group summary: locked, or when it will lock
export function GroupLockNotice({ group }: { group: Pick<Group, 'isLocked' | 'lockedAt'> }) {
  if (group.isLocked)
    return (
      <View className='bg-secondary flex-row items-start gap-2.5 rounded-lg p-3'>
        <Icon as={LockIcon} className='text-muted-foreground mt-0.5 size-4' />
        <Text className='text-muted-foreground flex-1 text-sm'>
          <Text className='text-sm font-semibold'>Settled and locked. </Text>
          Expenses can no longer be added, edited or deleted.
        </Text>
      </View>
    )

  if (group.lockedAt)
    return (
      <Text className='text-muted-foreground text-xs'>
        Everyone is settled up. This group locks on {format(group.lockedAt, 'd MMM yyyy')} unless a
        new expense is added.
      </Text>
    )

  return null
}

// Shown instead of the expense form when a locked group is reached by a link or a stale screen
export function GroupLockedScreen() {
  return (
    <View className='flex-1 justify-center p-6'>
      <Empty
        title={LOCKED_LABEL}
        icon={LockIcon}
        description='Everyone settled up over a week ago, so its expenses can no longer change.'
      />
    </View>
  )
}
