import { Home } from '#/page/home/Home'
import { jobSearchSchema } from '#/lib/jobs'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  validateSearch: jobSearchSchema,
  component: Home,
})
