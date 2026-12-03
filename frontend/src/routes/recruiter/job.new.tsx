import { createFileRoute } from '@tanstack/react-router'

import { NewJobPage } from '#/page/recruiter/job/NewJobPage'

export const Route = createFileRoute('/recruiter/job/new')({
  component: NewJobPage,
})
