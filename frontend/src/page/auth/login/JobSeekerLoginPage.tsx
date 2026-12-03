import { LoginForm } from './LoginForm'

export function JobSeekerLoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10 sm:px-6">
      <LoginForm role="job-seeker" />
    </main>
  )
}
