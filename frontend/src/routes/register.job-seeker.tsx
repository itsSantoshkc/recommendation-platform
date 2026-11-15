import { JobSeekerRegistrationForm } from '#/components/job-seeker-registration-form'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/register/job-seeker')({
  component: JobSeekerRegistrationPage,
})

function JobSeekerRegistrationPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10 sm:px-6">
      <JobSeekerRegistrationForm />
    </main>
  )
}
