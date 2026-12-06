import { createFileRoute } from '@tanstack/react-router'
import { EditJobPage } from '#/page/recruiter/job/EditJobPage'
import { authClient } from '#/lib/auth-client'

export const Route = createFileRoute('/recruiter/job/$jobId/edit')({
  beforeLoad: async () => {
    const { data: session } = await authClient.getSession()

    if (!session) {
      throw new Error('Unauthorized')
    }

    return { session }
  },
  component: EditJobRoute,
})

function EditJobRoute() {
  const { jobId } = Route.useParams()
  return <EditJobPage jobId={jobId} />
}
