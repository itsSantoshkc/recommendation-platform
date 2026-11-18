import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'

import { Skeleton } from '#/components/ui/skeleton'
import { UserNavbar } from '#/components/user-navbar'
import { loadResumeDraft } from '../actions/local-storage'
import { getResumePdfFilename } from '../pdf-utils'
import type { ResumeDraft } from '../actions/local-storage'

const ResumePdfPanel = lazy(() =>
  import('../components/resume-pdf-panel').then((module) => ({
    default: module.ResumePdfPanel,
  })),
)

type ResumeLoadState =
  | { status: 'loading' }
  | { status: 'ready'; draft: ResumeDraft }
  | { status: 'not-found' }
  | { status: 'error'; message: string }

type PublicResumePageProps = {
  slug: string
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred.'
}

export function PublicResumePage({ slug }: PublicResumePageProps) {
  const [loadState, setLoadState] = useState<ResumeLoadState>({
    status: 'loading',
  })

  useEffect(() => {
    try {
      const draft = loadResumeDraft(slug)
      setLoadState(draft ? { status: 'ready', draft } : { status: 'not-found' })
    } catch (error) {
      setLoadState({ status: 'error', message: getErrorMessage(error) })
    }
  }, [slug])

  return (
    <div className="min-h-svh bg-muted/30">
      <UserNavbar />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        {loadState.status === 'loading' ? (
          <Skeleton className="h-[32rem] w-full" />
        ) : loadState.status === 'not-found' ? (
          <section className="mx-auto max-w-xl rounded-xl border bg-card p-6 text-center">
            <h1 className="text-xl font-semibold">Resume unavailable</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This resume is not saved in this browser. Resume viewing is
              currently limited to the browser where the draft was created.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border px-4 text-sm font-medium hover:bg-muted"
            >
              Back to jobs
            </Link>
          </section>
        ) : loadState.status === 'error' ? (
          <section
            role="alert"
            className="mx-auto max-w-xl rounded-xl border border-destructive/40 bg-card p-6 text-center"
          >
            <h1 className="text-xl font-semibold">
              Could not load this resume
            </h1>
            <p className="mt-2 text-sm text-destructive">{loadState.message}</p>
          </section>
        ) : (
          <>
            <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                  {loadState.draft.data.basics.fullName.trim() ||
                    loadState.draft.title}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Read-only resume view
                </p>
              </div>
              <Link
                to="/resumes/$id/edit"
                params={{ id: slug }}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border bg-background px-4 text-sm font-medium hover:bg-muted"
              >
                Edit resume
              </Link>
            </header>
            <Suspense fallback={<Skeleton className="h-[32rem] w-full" />}>
              <ResumePdfPanel
                data={loadState.draft.data}
                fileName={getResumePdfFilename(
                  loadState.draft.data.basics.fullName,
                )}
              />
            </Suspense>
          </>
        )}
      </main>
    </div>
  )
}
