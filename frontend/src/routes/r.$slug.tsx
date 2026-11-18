import { PublicResumePage } from '#/features/resume-builder/pages/public-resume-page'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/r/$slug')({
  component: PublicResumeRoute,
})

function PublicResumeRoute() {
  const { slug } = Route.useParams()
  return <PublicResumePage slug={slug} />
}
