// src/routes/user/route.tsx
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { authClient } from '#/lib/auth-client'

export const Route = createFileRoute('/recruiter')({
  beforeLoad: async ({ location }) => {
    const { data: session } = await authClient.getSession()

    if (!session) {
      throw redirect({
        to: '/login', // your real login route
        search: { redirect: location.href },
      })
    }

    if (session.user.accountType === 'USER') {
      throw redirect({ to: '/' }) // wrong account type
    }

    return { session }
  },
  component: () => <Outlet />,
})
