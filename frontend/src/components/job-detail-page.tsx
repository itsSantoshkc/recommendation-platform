import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { UserNavbar } from '#/components/user-navbar'
import { demoJobs, formatJobDate } from '#/lib/jobs'

type JobDetailPageProps = {
  jobId: string
}

export function JobDetailPage({ jobId }: JobDetailPageProps) {
  const job = demoJobs.find((listing) => listing.id === jobId)

  return (
    <div className="min-h-svh bg-background">
      <UserNavbar />
      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <Button
          render={<Link to="/" />}
          nativeButton={false}
          variant="ghost"
          className="min-h-11 self-start px-2"
        >
          Back to jobs
        </Button>

        {job ? (
          <>
            <Card>
              <CardHeader className="gap-3">
                <p className="text-sm font-medium text-primary">
                  {job.category}
                </p>
                <CardTitle className="text-3xl font-semibold">
                  <h1>{job.title}</h1>
                </CardTitle>
                <p className="text-lg text-muted-foreground">{job.company}</p>
                <p className="text-sm text-muted-foreground">
                  {job.location} · {job.experience} · {job.jobType}
                </p>
                <p className="text-xs text-muted-foreground">
                  Posted {formatJobDate(job.postedAt)} · Expires{' '}
                  {formatJobDate(job.expiresAt)}
                </p>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>About the role</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <p className="leading-7 text-muted-foreground">
                  {job.description}
                </p>
                <section className="flex flex-col gap-3">
                  <h2 className="font-semibold">What you&apos;ll do</h2>
                  <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-6 text-muted-foreground">
                    {job.responsibilities.map((responsibility) => (
                      <li key={responsibility}>{responsibility}</li>
                    ))}
                  </ul>
                </section>
                <section className="flex flex-col gap-3">
                  <h2 className="font-semibold">What you&apos;ll bring</h2>
                  <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-6 text-muted-foreground">
                    {job.qualifications.map((qualification) => (
                      <li key={qualification}>{qualification}</li>
                    ))}
                  </ul>
                </section>
                <section className="flex flex-col gap-3">
                  <h2 className="font-semibold">Skills</h2>
                  <p className="text-sm text-muted-foreground">
                    {job.skills.join(' · ')}
                  </p>
                </section>
                <p className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">
                  This is a sample listing for the JobRec homepage demo.
                </p>
              </CardContent>
            </Card>
          </>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>
                <h1>Job not found</h1>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-start gap-4">
              <p className="text-sm text-muted-foreground">
                This sample listing may have been removed.
              </p>
              <Button render={<Link to="/" />} nativeButton={false}>
                Browse jobs
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
