import { JobDetailPage } from '#/page/job-detail/JobDetailPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/jobs/$jobId')({
  component: JobDetailRoute,
})

function JobDetailRoute() {
  const { jobId } = Route.useParams()
  return <JobDetailPage jobId={jobId} />
}
