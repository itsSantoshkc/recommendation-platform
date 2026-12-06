import { ArrowLeft, BriefcaseBusiness } from 'lucide-react'
import { Link } from '@tanstack/react-router'

import { buttonVariants } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { EditJobForm } from './EditJobForm'

type EditJobPageProps = {
  jobId: string
}

export function EditJobPage({ jobId }: EditJobPageProps) {
  return (
    <main className="min-h-svh bg-muted/30 px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <Link
          to="/recruiter/dashboard"
          className={buttonVariants({
            variant: 'ghost',
            className: 'w-fit px-2 text-muted-foreground',
          })}
        >
          <ArrowLeft data-icon="inline-start" />
          Back to dashboard
        </Link>

        <header className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BriefcaseBusiness aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-primary">
              Recruiter workspace
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Edit job post
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              Update the role details and requirements for this opening.
            </p>
          </div>
        </header>

        <Card>
          <CardHeader className="border-b border-border pb-5">
            <CardTitle className="text-xl">Job information</CardTitle>
            <CardDescription>
              Edit each section to update your opening.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <EditJobForm jobId={jobId} />
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
