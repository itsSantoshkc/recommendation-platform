import { RegistrationRoleDialog } from '#/components/registration-role-dialog'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/registration')({
  component: RegistrationPage,
})

function RegistrationPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10 sm:px-6">
      <RegistrationRoleDialog />
    </main>
  )
}
