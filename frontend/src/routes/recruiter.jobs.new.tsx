import { createFileRoute } from '@tanstack/react-router'

import { NewJobPage } from '#/page/recruiter/jobs/NewJobPage'

export const Route = createFileRoute('/recruiter/jobs/new')({
  component: NewJobPage,
})
