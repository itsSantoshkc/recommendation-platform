import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'

import { HomeSkeleton } from './HomeSkeleton'
import { HomeSearch } from './HomeSearch'
import { JobFilters } from './JobFilters'
import { JobListingCard } from './JobListingCard'
import { UserNavbar } from '#/components/user-navbar'
import type { JobFilterValues } from './JobFilters'
import { JobApi, type JobResponse } from '#/api/JobApi'
import type { JobListing } from '#/lib/jobs'
import type { JobSearchParams } from '#/lib/jobs'

function mapApiJobToListing(job: JobResponse): JobListing {
  return {
    id: job.id,
    title: job.title,
    company: job.company_id,
    location: job.location,
    experience: job.experience as JobListing['experience'],
    category: job.jobType,
    jobType: job.jobType as JobListing['jobType'],
    postedAt: job.created_at,
    expiresAt: job.applicationDeadline,
    skills: job.skills,
    description: job.description,
    responsibilities: [],
    qualifications: [],
  }
}

export function Home() {
  const search = useSearch({ from: '/' })
  const navigate = useNavigate({ from: '/' })
  const [isLoading, setIsLoading] = useState(true)
  const [jobs, setJobs] = useState<JobListing[]>([])

  const fetchJobs = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await JobApi.list()
      setJobs(data.map(mapApiJobToListing))
    } catch {
      setJobs([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  const filteredJobs = useMemo(() => {
    const query = search.q?.trim().toLocaleLowerCase() ?? ''
    const titleFilter = search.title?.trim().toLocaleLowerCase() ?? ''
    const locationFilter = search.location?.trim().toLocaleLowerCase() ?? ''
    const experienceFilter = search.experience
    const jobTypeFilter = search.jobType

    return jobs.filter((job) => {
      const matchesQuery = !query || job.title.toLocaleLowerCase().includes(query)
      const matchesTitle = !titleFilter || job.title.toLocaleLowerCase().includes(titleFilter)
      const matchesLocation =
        !locationFilter || job.location.toLocaleLowerCase().includes(locationFilter)
      const matchesExperience =
        !experienceFilter ||
        job.experience.toLocaleLowerCase().includes(experienceFilter.toLocaleLowerCase())
      const matchesJobType = !jobTypeFilter || job.jobType === jobTypeFilter
      return (
        matchesQuery &&
        matchesTitle &&
        matchesLocation &&
        matchesExperience &&
        matchesJobType
      )
    })
  }, [jobs, search])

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
          <HomeSkeleton />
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
            <p className="max-w-2xl text-base leading-7 text-muted-foreground">
              Explore opportunities by role, skills, and location.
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
                  {filteredJobs.length
                    ? `${filteredJobs.length} ${
                        filteredJobs.length === 1 ? 'role' : 'roles'
                      }`
                    : 'No roles match those filters'}
                </p>
              </div>
            </div>

            {filteredJobs.length ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredJobs.map((job) => (
                  <JobListingCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed bg-muted/20 px-6 py-12 text-center">
                <h3 className="font-semibold">No matching jobs found</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try a broader title or location, or clear a filter to see more
                  roles.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
