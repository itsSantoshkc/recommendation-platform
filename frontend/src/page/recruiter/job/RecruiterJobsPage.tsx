import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router'
import { ArrowUpDown, Plus, Search } from 'lucide-react'

import { RecruiterSidebar } from '#/components/recruiter/RecruiterSidebar'
import { Badge } from '#/components/ui/badge'
import { Button, buttonVariants } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { Input } from '#/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '#/components/ui/tabs'
import { JobActionsMenu, RecruiterJobCard } from './RecruiterJobCard'
import type { RecruiterJob } from './RecruiterJobCard'
import { JobApi } from '#/api/JobApi'
import { authClient } from '#/lib/auth-client.ts'

type JobFilter = 'all' | 'active' | 'closed'
type SortOrder = 'newest' | 'oldest' | 'title'

const jobFilters: { label: string; value: JobFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Closed', value: 'closed' },
]

function isJobFilter(value: string | null): value is JobFilter {
  return value === 'all' || value === 'active' || value === 'closed'
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function RecruiterJobsPage() {
  const { data: session } = authClient.useSession()
  const recruiterId = session?.user?.id ?? ''
  const [jobs, setJobs] = useState<RecruiterJob[]>([])
  const [filter, setFilter] = useState<JobFilter>('all')
  const [search, setSearch] = useState('')
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest')
  const [isLoading, setIsLoading] = useState(true)
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const navigate = useNavigate({ from: '/recruiter/job' })

  const handleEditJob = (jobId: string) => {
    navigate({ to: `/recruiter/job/${jobId}/edit` })
  }

  const fetchJobs = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await JobApi.list()
      const recruiterJobs = data.filter((job) => job.company_id === recruiterId)

      setJobs(
        recruiterJobs.map((job) => ({
          id: job.id,
          title: job.title,
          postedDate: job.created_at,
          vacancies: job.numberOfVacancies,
          jobType: (job.jobType as RecruiterJob['jobType']) ?? 'Remote',
          experience: job.experience,
          salaryRange: job.salary,
          deadline: job.applicationDeadline,
          applicants: 0,
          status: 'Active',
        })),
      )
    } catch {
      setJobs([])
    } finally {
      setIsLoading(false)
    }
  }, [recruiterId])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  const visibleJobs = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()

    return jobs
      .filter((job) => {
        const matchesFilter =
          filter === 'all' || job.status.toLocaleLowerCase() === filter
        const matchesSearch =
          !query ||
          [job.title, job.jobType, job.experience]
            .join(' ')
            .toLocaleLowerCase()
            .includes(query)

        return matchesFilter && matchesSearch
      })
      .sort((first, second) => {
        if (sortOrder === 'title') {
          return first.title.localeCompare(second.title)
        }

        const dateDifference =
          new Date(second.postedDate).getTime() -
          new Date(first.postedDate).getTime()
        return sortOrder === 'newest' ? dateDifference : -dateDifference
      })
  }, [filter, jobs, search, sortOrder])

  const filterCounts = {
    all: jobs.length,
    active: jobs.filter((job) => job.status === 'Active').length,
    closed: jobs.filter((job) => job.status === 'Closed').length,
  }

  if (pathname === '/recruiter/job/new' || pathname.startsWith('/recruiter/job/') && pathname.includes('/edit')) {
    return <Outlet />
  }

  return (
    <div className="min-h-svh bg-background">
      <RecruiterSidebar />
      <main className="min-w-0 p-4 md:ml-64 md:p-6 lg:p-8">
        <div className="flex w-full min-w-0 flex-col gap-6 xl:gap-8">
          <header className="flex flex-col gap-1">
            <h1 className="text-3xl font-semibold tracking-tight">Jobs</h1>
            <p className="text-muted-foreground">
              Manage your openings and keep track of applicants.
            </p>
          </header>

          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <Tabs
              value={filter}
              onValueChange={(value) => {
                if (isJobFilter(value)) setFilter(value)
              }}
            >
              <TabsList
                variant="line"
                aria-label="Filter jobs by status"
                className="h-11 w-full justify-start sm:w-fit"
              >
                {jobFilters.map(({ label, value }) => (
                  <TabsTrigger
                    key={value}
                    value={value}
                    className="h-11 min-w-0 gap-1 px-2"
                  >
                    {label}
                    <span className="text-xs text-muted-foreground">
                      {filterCounts[value]}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap xl:flex-nowrap">
              <div className="relative min-w-0 flex-1 sm:w-48 sm:flex-none lg:w-56 xl:w-64">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  aria-label="Search jobs"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search jobs..."
                  className="h-11 pl-9"
                />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      className="h-11 w-full sm:w-auto"
                    />
                  }
                >
                  <ArrowUpDown data-icon="inline-start" aria-hidden="true" />
                  Sort
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-44">
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      className="min-h-11 cursor-pointer"
                      onClick={() => setSortOrder('newest')}
                    >
                      Newest first
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="min-h-11 cursor-pointer"
                      onClick={() => setSortOrder('oldest')}
                    >
                      Oldest first
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="min-h-11 cursor-pointer"
                      onClick={() => setSortOrder('title')}
                    >
                      Position A–Z
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>

              <Link
                to="/recruiter/job/new"
                className={buttonVariants({
                  size: 'lg',
                  className: 'h-11 w-full sm:w-auto',
                })}
              >
                <Plus data-icon="inline-start" aria-hidden="true" />
                Create a post
              </Link>
            </div>
          </div>

          {isLoading ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                Loading your jobs…
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="hidden md:block">
                <Card className="min-w-0 gap-0">
                  <CardHeader className="border-b border-border py-4">
                    <CardTitle>Job postings</CardTitle>
                    <CardDescription>
                      Showing {visibleJobs.length} of {jobs.length} job posts
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="min-w-0 p-0">
                    <div className="w-full min-w-0 contain-layout overflow-x-auto overscroll-x-contain">
                      <table className="w-full min-w-[1180px] text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/40 text-left">
                            <th
                              scope="col"
                              className="w-16 px-4 py-3 font-medium text-muted-foreground"
                            >
                              S.N
                            </th>
                            <th
                              scope="col"
                              className="min-w-52 px-4 py-3 font-medium text-muted-foreground"
                            >
                              Job Position
                            </th>
                            <th
                              scope="col"
                              className="px-4 py-3 font-medium text-muted-foreground"
                            >
                              Posted Date
                            </th>
                            <th
                              scope="col"
                              className="px-4 py-3 font-medium text-muted-foreground"
                            >
                              Vacancy
                            </th>
                            <th
                              scope="col"
                              className="px-4 py-3 font-medium text-muted-foreground"
                            >
                              Job Type
                            </th>
                            <th
                              scope="col"
                              className="px-4 py-3 font-medium text-muted-foreground"
                            >
                              Experience
                            </th>
                            <th
                              scope="col"
                              className="px-4 py-3 font-medium text-muted-foreground"
                            >
                              Salary Range
                            </th>
                            <th
                              scope="col"
                              className="px-4 py-3 font-medium text-muted-foreground"
                            >
                              Deadline
                            </th>
                            <th
                              scope="col"
                              className="px-4 py-3 text-right font-medium text-muted-foreground"
                            >
                              No of Applicant
                            </th>
                            <th scope="col" className="w-16 px-4 py-3">
                              <span className="sr-only">Actions</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {visibleJobs.length > 0 ? (
                            visibleJobs.map((job, index) => (
                              <tr
                                key={job.id}
                                className="border-b border-border/70 last:border-0 hover:bg-muted/30"
                              >
                                <td className="px-4 py-4 text-muted-foreground">
                                  {index + 1}
                                </td>
                                <td className="px-4 py-4">
                                  <div className="flex flex-col gap-1.5">
                                    <span className="font-medium text-foreground">
                                      {job.title}
                                    </span>
                                    <Badge
                                      variant={
                                        job.status === 'Active'
                                          ? 'secondary'
                                          : 'outline'
                                      }
                                      className="w-fit"
                                    >
                                      {job.status}
                                    </Badge>
                                  </div>
                                </td>
                                <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                                  {formatDate(job.postedDate)}
                                </td>
                                <td className="px-4 py-4">{job.vacancies}</td>
                                <td className="px-4 py-4">{job.jobType}</td>
                                <td className="px-4 py-4">{job.experience}</td>
                                <td className="whitespace-nowrap px-4 py-4">
                                  {job.salaryRange}
                                </td>
                                <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                                  {formatDate(job.deadline)}
                                </td>
                                <td className="px-4 py-4 text-right font-medium">
                                  {job.applicants}
                                </td>
                                <td className="px-4 py-4">
                                  <JobActionsMenu
                                    jobTitle={job.title}
                                    jobId={job.id}
                                    onEdit={handleEditJob}
                                  />
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan={10}
                                className="px-4 py-12 text-center text-muted-foreground"
                              >
                                No job posts match your filters.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <section
                aria-label="Job postings"
                className="flex flex-col gap-3 md:hidden"
              >
                <header className="flex flex-col gap-1">
                  <h2 className="text-lg font-semibold">Job postings</h2>
                  <p className="text-sm text-muted-foreground">
                    Showing {visibleJobs.length} of {jobs.length} job posts
                  </p>
                </header>
                {visibleJobs.length > 0 ? (
                  visibleJobs.map((job) => (
                    <RecruiterJobCard
                      key={job.id}
                      job={job}
                      postedDate={formatDate(job.postedDate)}
                      deadline={formatDate(job.deadline)}
                      onEdit={handleEditJob}
                    />
                  ))
                ) : (
                  <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                      No job posts match your filters.
                    </CardContent>
                  </Card>
                )}
              </section>
            </>
          )}

          {!isLoading && jobs.length === 0 && recruiterId && (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                You haven’t posted any jobs yet.
                <CardFooter className="mt-4">
                  <Link
                    to="/recruiter/job/new"
                    className={buttonVariants()}
                  >
                    Create your first post
                  </Link>
                </CardFooter>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
