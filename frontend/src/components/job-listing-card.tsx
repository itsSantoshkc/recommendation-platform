import { Link } from '@tanstack/react-router'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { formatJobDate } from '#/lib/jobs'
import type { JobListing } from '#/lib/jobs'

type JobListingCardProps = {
  job: JobListing
}

export function JobListingCard({ job }: JobListingCardProps) {
  return (
    <Card className="h-full transition-colors hover:ring-primary/25">
      <CardHeader className="gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            {job.category}
          </span>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {job.jobType}
          </span>
        </div>
        <CardTitle className="text-lg">
          <h3>
            <Link
              to="/jobs/$jobId"
              params={{ jobId: job.id }}
              className="rounded-sm font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {job.title}
            </Link>
          </h3>
        </CardTitle>
        <CardDescription className="font-medium text-foreground">
          {job.company}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Location</dt>
            <dd className="mt-0.5 font-medium">{job.location}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Experience</dt>
            <dd className="mt-0.5 font-medium">{job.experience}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Posted</dt>
            <dd className="mt-0.5 font-medium">
              {formatJobDate(job.postedAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Expires</dt>
            <dd className="mt-0.5 font-medium">
              {formatJobDate(job.expiresAt)}
            </dd>
          </div>
        </dl>
        <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
          {job.description}
        </p>
        <ul className="flex flex-wrap gap-1.5" aria-label="Skills">
          {job.skills.map((skill) => (
            <li
              key={skill}
              className="rounded-md border bg-background px-2 py-1 text-xs text-muted-foreground"
            >
              {skill}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
