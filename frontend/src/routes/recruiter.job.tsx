import { createFileRoute } from '@tanstack/react-router'

import { RecruiterJobsPage } from '#/page/recruiter/job/RecruiterJobsPage'

export const Route = createFileRoute('/recruiter/job')({
  component: RecruiterJobsPage,
})
