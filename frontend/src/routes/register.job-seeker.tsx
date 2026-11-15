import { JobSeekerRegistrationPage } from '#/page/auth/registration/JobSeekerRegistrationPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/register/job-seeker')({
  component: JobSeekerRegistrationPage,
})
