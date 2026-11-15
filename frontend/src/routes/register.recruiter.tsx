import { RecruiterRegistrationForm } from '#/components/recruiter-registration-form'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/register/recruiter')({
  component: RecruiterRegistrationPage,
})

function RecruiterRegistrationPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10 sm:px-6">
      <RecruiterRegistrationForm />
    </main>
  )
}
