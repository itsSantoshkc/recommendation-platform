import { ResumeNewPage } from '#/page/resume-new/ResumeNewPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/resume/new')({
  component: ResumeNewRoute,
})

function ResumeNewRoute() {
  return <ResumeNewPage />
}
