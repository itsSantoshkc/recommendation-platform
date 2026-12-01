import { RecruiterLoginPage } from '#/page/auth/login/RecruiterLoginPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/login/recruiter')({
  component: RecruiterLoginPage,
})
