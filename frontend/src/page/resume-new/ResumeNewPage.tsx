import { useNavigate } from '@tanstack/react-router'
import { authClient } from '#/lib/auth-client'

import { ResumeEditorPage } from '#/features/resume-builder/components/resume-editor-page'

export function ResumeNewPage() {
  const { data: session } = authClient.useSession()
  const user = session?.user
  const navigate = useNavigate({ from: '/resume/new' })

  if (!user) {
    navigate({ to: '/login' })
    return null
  }

  return <ResumeEditorPage resumeId="new" />
}
