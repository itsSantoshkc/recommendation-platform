import { Suspense, useCallback, useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'

import { Skeleton } from '#/components/ui/skeleton'
import { UserNavbar } from '#/components/user-navbar'
import { ResumeApi } from '#/api/ResumeApi'
import { getAccessToken } from '#/lib/auth-token'
import { formatJobDate } from '#/lib/jobs'
import { ResumePdfPanel } from '../components/resume-pdf-panel'
import type { ResumeData } from '../schema/resume-data'

type ServerResume = {
  id: string
  user_id: string
  title: string
  data: ResumeData
  created_at: string
  updated_at: string
}

type ResumeLoadState =
  | { status: 'loading' }
  | { status: 'ready'; resume: ServerResume }
  | { status: 'not-found' }
  | { status: 'error'; message: string }

type PublicResumePageProps = {
  slug: string
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}

export function PublicResumePage({ slug }: PublicResumePageProps) {
  const [loadState, setLoadState] = useState<ResumeLoadState>({
    status: 'loading',
  })

  const fetchResume = useCallback(async () => {
    setLoadState({ status: 'loading' })
    try {
      const token = getAccessToken()

      const response = await ResumeApi.request<{
        success: boolean
        resume: ServerResume
      }>({
        method: 'GET',
        url: `/${slug}`,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })

      if (!response.data.success || !response.data.resume) {
        setLoadState({ status: 'not-found' })
        return
      }

      setLoadState({ status: 'ready', resume: response.data.resume })
    } catch (error) {
      setLoadState({ status: 'error', message: getErrorMessage(error) })
    }
  }, [slug])

  useEffect(() => {
    fetchResume()
  }, [fetchResume])

  return (
    <div className="min-h-svh bg-muted/30">
      <UserNavbar />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        {loadState.status === 'loading' ? (
          <Skeleton className="h-[32rem] w-full" />
        ) : loadState.status === 'not-found' ? (
          <section className="mx-auto max-w-xl rounded-xl border bg-card p-6 text-center">
            <h1 className="text-xl font-semibold">Resume not found</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This resume could not be found.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border px-4 text-sm font-medium hover:bg-muted"
            >
              Back to Home
            </Link>
          </section>
        ) : loadState.status === 'error' ? (
          <section
            role="alert"
            className="mx-auto max-w-xl rounded-xl border border-destructive/40 bg-card p-6 text-center"
          >
            <h1 className="text-xl font-semibold">Could not load this resume</h1>
            <p className="mt-2 text-sm text-destructive">{loadState.message}</p>
          </section>
        ) : (
          <>
            <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                  {loadState.resume.title || 'Untitled resume'}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Read-only resume view
                </p>
              </div>
              <Link
                to="/resume/$id/edit"
                params={{ id: loadState.resume.id }}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border bg-background px-4 text-sm font-medium hover:bg-muted"
              >
                Edit resume
              </Link>
            </header>
            <section className="mb-6">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <dt className="font-medium text-muted-foreground">Created</dt>
                <dd className="font-medium text-foreground">
                  {formatJobDate(loadState.resume.created_at)}
                </dd>
                <dt className="font-medium text-muted-foreground">Updated</dt>
                <dd className="font-medium text-foreground">
                  {formatJobDate(loadState.resume.updated_at)}
                </dd>
              </dl>
            </section>
            <Suspense fallback={<Skeleton className="h-[32rem] w-full" />}>
              <ResumePdfPanel
                data={loadState.resume.data}
                fileName={loadState.resume.title || 'resume'}
              />
            </Suspense>
          </>
        )}
      </main>
    </div>
  )
}
