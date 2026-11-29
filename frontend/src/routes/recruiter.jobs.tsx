import { createFileRoute } from '@tanstack/react-router'

import { RecruiterJobsPage } from '#/page/recruiter/jobs/RecruiterJobsPage'

export const Route = createFileRoute('/recruiter/jobs')({
  component: RecruiterJobsPage,
})
