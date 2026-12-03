import { RecruiterDashboardPage } from '#/page/recruiter/RecruiterDashboardPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/recruiter/dashboard')({
  component: RecruiterDashboardPage,
})
