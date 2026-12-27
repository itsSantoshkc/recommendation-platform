import { useCallback, useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { UserNavbar } from '#/components/user-navbar'
import { formatJobDate } from '#/lib/jobs'
import { JobApi } from '#/api/JobApi'
import { ResumeApi } from '#/api/ResumeApi'
import { authClient } from '#/lib/auth-client'
import { getAccessToken } from '#/lib/auth-token'
import { toast } from '#/components/ui/use-toast'
import { Eye } from 'lucide-react'

type JobDetailPageProps = {
  jobId: string
}

type ResumeItem = {
  id: string
  user_id: string
  title: string
  data: unknown
  created_at: string
  updatedAt: string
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
  const [applyDialogOpen, setApplyDialogOpen] = useState(false)
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null)
  const [resumes, setResumes] = useState<ResumeItem[]>([])
  const [isLoadingResumes, setIsLoadingResumes] = useState(false)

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

  const fetchResumes = useCallback(async () => {
    setIsLoadingResumes(true)
    try {
      const { data: session } = await authClient.getSession()
      const user = session?.user
      if (!user) return
      const token = getAccessToken()
      const response = await ResumeApi.request<{ items: ResumeItem[]; count: number }>({
        method: 'GET',
        url: '',
        params: { userId: user.id },
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      setResumes(response.data.items ?? [])
    } catch {
      setResumes([])
    } finally {
      setIsLoadingResumes(false)
    }
  }, [])

  const handleApply = async () => {
    if (!selectedResumeId || !job) return
    try {
      setApplyDialogOpen(false)
      toast({
        title: 'Application submitted',
        description: `You have applied for "${job.title}" with your selected resume.`,
      })
    } catch {
      toast({
        title: 'Application failed',
        description: 'Unable to submit your application. Please try again.',
      })
    }
  }

  useEffect(() => {
    fetchJob()
  }, [fetchJob])

  useEffect(() => {
    if (applyDialogOpen) {
      fetchResumes()
    }
  }, [applyDialogOpen, fetchResumes])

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
              <CardFooter className="flex items-center gap-4">
                <Button
                  type="button"
                  onClick={() => {
                    setSelectedResumeId(null)
                    setApplyDialogOpen(true)
                  }}
                >
                  Apply
                </Button>
              </CardFooter>
            </Card>

            <Dialog open={applyDialogOpen} onOpenChange={setApplyDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Apply with a resume</DialogTitle>
                  <DialogDescription>
                    Select the resume you want to submit for this position.
                  </DialogDescription>
                </DialogHeader>
                {isLoadingResumes ? (
                  <p className="text-sm text-muted-foreground">
                    Loading resumes…
                  </p>
                ) : resumes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    You have no resumes yet. Create one first.
                  </p>
                ) : (
                    <div className="space-y-2">
                      {resumes.map((resume) => (
                        <div
                          key={resume.id}
                          className="flex items-center gap-2 p-3 rounded-lg border transition-colors"
                        >
                          <input
                            type="radio"
                            name="resume"
                            value={resume.id}
                            checked={selectedResumeId === resume.id}
                            onChange={() => setSelectedResumeId(resume.id)}
                            className="text-primary shrink-0"
                          />
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {resume.title || 'Untitled resume'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatJobDate(resume.updatedAt)}
                            </p>
                          </div>
                          <Link
                            to="/r/$slug"
                            params={{ slug: resume.id }}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-primary transition-colors"
                            aria-label="View resume"
                          >
                            <Eye size={16} strokeWidth={2} />
                          </Link>
                        </div>
                      ))}
                    </div>
                )}
                <DialogFooter>
                  <Button type="button" onClick={() => setApplyDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleApply}
                    disabled={!selectedResumeId}
                  >
                    Apply
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </>
        )}
      </main>
    </div>
  )
}
