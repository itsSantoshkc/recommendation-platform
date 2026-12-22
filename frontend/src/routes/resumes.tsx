import { ResumesPage } from '#/page/resumes/ResumesPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/resumes')({
  component: ResumesRoute,
})

function ResumesRoute() {
  return <ResumesPage />
}
