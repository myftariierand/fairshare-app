import { Linking } from 'react-native'

import { Text } from '@/components/ui/text'
import { PRIVACY_URL, TERMS_URL } from '@/lib/legal'

// Under the sign-in and sign-up forms; Google sign-in creates an account too
export function LegalNotice() {
  return (
    <Text className='text-muted-foreground mt-6 text-center text-xs leading-5'>
      By continuing, you agree to our{' '}
      <Text
        className='text-foreground text-xs underline'
        role='link'
        onPress={() => Linking.openURL(TERMS_URL)}
      >
        Terms of Service
      </Text>{' '}
      and{' '}
      <Text
        className='text-foreground text-xs underline'
        role='link'
        onPress={() => Linking.openURL(PRIVACY_URL)}
      >
        Privacy Policy
      </Text>
      .
    </Text>
  )
}
