import { ResumeEditorPage } from '#/features/resume-builder/components/resume-editor-page'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/resumes/$id/edit')({
  component: ResumeEditorRoute,
})

function ResumeEditorRoute() {
  const { id } = Route.useParams()
  return <ResumeEditorPage resumeId={id} />
}
