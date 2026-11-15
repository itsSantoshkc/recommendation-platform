import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'

import { HomePageSkeleton } from '#/components/home-page-skeleton'
import { HomeSearch } from '#/components/home-search'
import { JobFilters } from '#/components/job-filters'
import { JobListingCard } from '#/components/job-listing-card'
import { UserNavbar } from '#/components/user-navbar'
import type { JobFilterValues } from '#/components/job-filters'
import { filterJobs } from '#/lib/jobs'
import type { JobSearchParams } from '#/lib/jobs'

export function HomePage() {
  const search = useSearch({ from: '/' })
  const navigate = useNavigate({ from: '/' })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsLoading(false), 450)
    return () => window.clearTimeout(timeout)
  }, [])

  const jobs = useMemo(() => filterJobs(search), [search])
  const filters: JobFilterValues = {
    title: search.title ?? '',
    location: search.location ?? '',
    experience: search.experience ?? '',
    jobType: search.jobType ?? '',
  }

  function updateSearch(query: string) {
    void navigate({
      search: (previous) => ({
        ...previous,
        q: query || undefined,
      }),
    })
  }

  function applyFilters(nextFilters: JobSearchParams) {
    void navigate({
      search: (previous) => ({
        ...previous,
        ...nextFilters,
      }),
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-svh bg-background">
        <UserNavbar />
        <main>
          <HomePageSkeleton />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-background">
      <UserNavbar />
      <a
        href="#job-results"
        className="sr-only rounded-md bg-background p-3 text-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:ring-2 focus:ring-ring"
      >
        Skip to job listings
      </a>
      <main>
        <section className="border-b bg-primary/[0.035] px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 text-center">
            <p className="rounded-full border border-primary/15 bg-background px-3 py-1 text-xs font-semibold tracking-wide text-primary">
              YOUR NEXT CHAPTER STARTS HERE
            </p>
            <h1 className="max-w-3xl text-3xl leading-tight font-semibold tracking-tight text-foreground sm:text-5xl">
              Find a job that fits your future.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Explore opportunities by role, skills, and location. Search and
              filters update the page URL so you can share your results.
            </p>
            <p className="text-xs font-medium text-muted-foreground">
              Demo listings · Search and filters run locally
            </p>
            <div className="mt-2 w-full">
              <HomeSearch query={search.q ?? ''} onSearch={updateSearch} />
            </div>
          </div>
        </section>

        <section
          id="job-results"
          className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-10"
        >
          <aside aria-label="Filter jobs">
            <JobFilters filters={filters} onApply={applyFilters} />
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-xl font-semibold tracking-tight">
                  Open positions
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {jobs.length
                    ? `${jobs.length} sample ${jobs.length === 1 ? 'role' : 'roles'}`
                    : 'No roles match those filters'}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                Sample data for preview
              </span>
            </div>

            {jobs.length ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {jobs.map((job) => (
                  <JobListingCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed bg-muted/20 px-6 py-12 text-center">
                <h3 className="font-semibold">No matching jobs found</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try a broader title or location, or clear a filter to see more
                  sample roles.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
