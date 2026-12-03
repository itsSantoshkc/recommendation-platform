import { Link } from '@tanstack/react-router'

import { Badge } from '#/components/ui/badge'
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
          <Badge variant="outline">Work Type: {job.jobType}</Badge>
          <Badge variant="outline">Experience: {job.experience}</Badge>
        </div>
        <CardTitle className="text-lg">
          <h3>
            <Link
              to="/job/$jobId"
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
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Location: {job.location}</Badge>
          <Badge variant="outline">Posted: {formatJobDate(job.postedAt)}</Badge>
          <Badge variant="outline">Expires: {formatJobDate(job.expiresAt)}</Badge>
        </div>
        <p className="line-clamp-2 text-sm leading-6 text-muted-foreground" dangerouslySetInnerHTML={{ __html: job.description }}>
        </p>
        <div className="flex flex-wrap gap-1.5" aria-label="Skills">
          {job.skills.map((skill) => (
            <Badge key={skill} variant="outline">
              {skill}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
