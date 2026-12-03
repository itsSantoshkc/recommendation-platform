import { JobSeekerLoginPage } from '#/page/auth/login/JobSeekerLoginPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/login/job-seeker')({
  component: JobSeekerLoginPage,
})
