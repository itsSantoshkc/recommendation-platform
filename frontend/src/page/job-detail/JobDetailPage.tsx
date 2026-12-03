import { useCallback, useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { UserNavbar } from '#/components/user-navbar'
import { formatJobDate } from '#/lib/jobs'
import { JobApi } from '#/api/JobApi'

type JobDetailPageProps = {
  jobId: string
}

export function JobDetailPage({ jobId }: JobDetailPageProps) {
  const [job, setJob] = useState<{
    id: string
    title: string
    experience: string
    jobType: string
    location: string
    skills: string[]
    description: string
    applicationDeadline: string
    company_id: string
    created_at: string
  } | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const fetchJob = useCallback(async () => {
    setIsLoading(true)
    setNotFound(false)
    try {
      const data = await JobApi.get(jobId)
      setJob(data)
    } catch (error) {
      setNotFound(true)
    } finally {
      setIsLoading(false)
    }
  }, [jobId])

  useEffect(() => {
    fetchJob()
  }, [fetchJob])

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

        {isLoading ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Loading job…
            </CardContent>
          </Card>
        ) : notFound || !job ? (
          <Card>
            <CardHeader>
              <CardTitle>
                <h1>Job not found</h1>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-start gap-4">
              <p className="text-sm text-muted-foreground">
                This job posting may have been removed.
              </p>
              <Button render={<Link to="/" />} nativeButton={false}>
                Browse jobs
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader className="gap-3">
                <p className="text-sm font-medium text-primary">
                  {job.jobType}
                </p>
                <CardTitle className="text-3xl font-semibold">
                  <h1>{job.title}</h1>
                </CardTitle>
                <p className="text-lg text-muted-foreground">
                  Posted by {job.company_id}
                </p>
                <p className="text-sm text-muted-foreground">
                  {job.location} · {job.experience} · {job.jobType}
                </p>
                <p className="text-xs text-muted-foreground">
                  Posted {formatJobDate(job.created_at)} · Expires{' '}
                  {formatJobDate(job.applicationDeadline)}
                </p>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>About the role</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <p className="leading-7 text-muted-foreground" dangerouslySetInnerHTML={{ __html: job.description }}>
                </p>
                <section className="flex flex-col gap-3">
                  <h2 className="font-semibold">Skills</h2>
                  <p className="text-sm text-muted-foreground">
                    {job.skills.join(' · ') || 'No skills listed'}
                  </p>
                </section>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  )
}
