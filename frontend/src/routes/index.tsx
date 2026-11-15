import { HomePage } from '#/components/home-page'
import { jobSearchSchema } from '#/lib/jobs'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  validateSearch: jobSearchSchema,
  component: HomePage,
})
