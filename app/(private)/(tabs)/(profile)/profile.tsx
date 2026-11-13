import { Linking, Platform, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Link } from 'expo-router'
import { format } from 'date-fns'

import { useAuth } from '@/lib/auth-context'
import { useGetProfileQuery } from '@/services/profile'
import { PRIVACY_URL, TERMS_URL } from '@/lib/legal'

import {
  BugIcon,
  ExternalLinkIcon,
  FileTextIcon,
  LogOutIcon,
  ShieldIcon,
  UserIcon,
} from 'lucide-react-native'

import { Text } from '@/components/ui/text'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { InitialsAvatar } from '@/components/ui/initials-avatar'
import { ListRow } from '@/components/ui/list-row'
import { SectionLabel } from '@/components/ui/section-label'
import { Separator } from '@/components/ui/separator'

import { BalanceSummary } from '@/components/balance-summary'
import ToggleTheme from '@/components/profile/toggle-theme'
import AccentPicker from '@/components/profile/accent-picker'
import DeleteAccount from '@/components/profile/delete-account'

export default function ProfileScreen() {
  const insets = useSafeAreaInsets()
  const { signOut } = useAuth()
  const { data: user } = useGetProfileQuery()

  if (!user) {
    return null
  }

  const transactions = user.groups.flatMap(group => group.transactions)
  const involvedTransactions = transactions.filter(transaction =>
    transaction.splits.some(split => split.userId === user.id)
  ).length

  return (
    // No header on this tab. iOS adds the safe areas itself (automatic insets, which
    // also clear the tab bar); Android needs the status bar offset by hand.
    <ScrollView
      contentInsetAdjustmentBehavior='automatic'
      contentContainerClassName='gap-4 px-4 pb-10'
      contentContainerStyle={{ paddingTop: Platform.OS === 'ios' ? 16 : insets.top + 16 }}
    >
      <View className='flex-row items-center gap-4'>
        <InitialsAvatar name={user.name} className='size-16' textClassName='text-xl' />
        <View className='flex-1'>
          <Text className='text-2xl font-bold tracking-tight' numberOfLines={1}>
            {user.name}
          </Text>
          <Text className='text-muted-foreground mt-0.5' numberOfLines={1}>
            {user.email}
          </Text>
          <Text className='text-muted-foreground text-sm'>
            Member since {format(user.createdAt, 'MMMM yyyy')}
          </Text>
        </View>
      </View>

      <BalanceSummary userId={user.id} transactions={transactions} />

      <View className='flex-row gap-3'>
        <Stat value={user.groups.length} label='Groups' />
        <Stat value={user.friends.length} label='Friends' />
        <Stat value={involvedTransactions} label='Transactions' />
      </View>

      <SectionLabel className='mt-2'>Settings</SectionLabel>
      <Card className='gap-0 px-4 py-0'>
        <Link asChild href={'/profile/edit'}>
          <ListRow
            title={user.provider === 'local' ? 'Account & password' : 'Account'}
            leading={<Icon as={UserIcon} className='text-muted-foreground size-5' />}
            showChevron
          />
        </Link>
        <Separator />
        <ToggleTheme />
        <Separator />
        <AccentPicker />
      </Card>

      <SectionLabel className='mt-2'>Support</SectionLabel>
      <Card className='gap-0 px-4 py-0'>
        <Link asChild href={'/report-bug'}>
          <ListRow
            title='Report a bug'
            subtitle='Something broken? Let us know'
            leading={<Icon as={BugIcon} className='text-muted-foreground size-5' />}
            showChevron
          />
        </Link>
        <Separator />
        <ListRow
          title='Privacy policy'
          leading={<Icon as={ShieldIcon} className='text-muted-foreground size-5' />}
          trailing={<Icon as={ExternalLinkIcon} className='text-muted-foreground size-4' />}
          onPress={() => Linking.openURL(PRIVACY_URL)}
        />
        <Separator />
        <ListRow
          title='Terms of service'
          leading={<Icon as={FileTextIcon} className='text-muted-foreground size-5' />}
          trailing={<Icon as={ExternalLinkIcon} className='text-muted-foreground size-4' />}
          onPress={() => Linking.openURL(TERMS_URL)}
        />
      </Card>

      <Button variant='destructive' className='mt-2 w-full' onPress={signOut}>
        <Icon as={LogOutIcon} className='size-4' />
        <Text>Sign out</Text>
      </Button>

      <DeleteAccount needsPassword={user.provider === 'local'} />
    </ScrollView>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <Card className='flex-1 gap-0.5 p-4'>
      <Text className='font-mono text-xl font-semibold'>{value}</Text>
      <Text className='text-muted-foreground text-sm'>{label}</Text>
    </Card>
  )
}
