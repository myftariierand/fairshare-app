import { Stack, useLocalSearchParams } from 'expo-router'

import { useGetExpenseById, useGetGroupById } from '@/services/group'
import { ExpenseForm } from '@/components/group/expense-form'
import { GroupLockedScreen } from '@/components/group/group-lock'
import { useCenteredHeader } from '@/components/header-button'

export default function EditExpenseScreen() {
  const { groupId, expenseId } = useLocalSearchParams<{ groupId: string; expenseId: string }>()
  const { data: expense } = useGetExpenseById(expenseId)
  const { data: group } = useGetGroupById(groupId)
  const headerOptions = useCenteredHeader('Edit expense')

  if (!expense) return null

  return (
    <>
      <Stack.Screen options={{ headerShown: true, ...headerOptions }} />
      {group?.isLocked ? <GroupLockedScreen /> : <ExpenseForm data={expense} />}
    </>
  )
}
