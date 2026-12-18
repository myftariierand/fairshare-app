import { Stack } from 'expo-router'

import { useGetGroupById } from '@/services/group'
import { useGroupIdParam } from '@/hooks/use-group-id-param'

import { ExpenseForm } from '@/components/group/expense-form'
import { GroupLockedScreen } from '@/components/group/group-lock'
import { useCenteredHeader } from '@/components/header-button'

export default function AddExpense() {
  const headerOptions = useCenteredHeader('New expense')
  const { groupId } = useGroupIdParam()
  const { data: group } = useGetGroupById(groupId)

  return (
    <>
      <Stack.Screen options={headerOptions} />
      {group?.isLocked ? <GroupLockedScreen /> : <ExpenseForm />}
    </>
  )
}
