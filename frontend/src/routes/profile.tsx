import { ProfilePage } from '#/page/profile/ProfilePage'
import { createFileRoute } from '@tanstack/react-router'
import { authClient } from '#/lib/auth-client'

export const Route = createFileRoute('/profile')({
  beforeLoad: async () => {
    const { data: session } = await authClient.getSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    return { session }
  },
  component: ProfileRoute,
})

function ProfileRoute() {
  return <ProfilePage />
}
