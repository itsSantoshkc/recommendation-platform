import { Outlet, useRouterState } from '@tanstack/react-router'

import { LoginRoleDialog } from './LoginRoleDialog'

export function LoginPage() {
  const isLoginRoute = useRouterState({
    select: (state) => state.location.pathname === '/login',
  })

  return (
    <>
      {isLoginRoute && (
        <main className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10 sm:px-6">
          <LoginRoleDialog />
        </main>
      )}
      <Outlet />
    </>
  )
}
