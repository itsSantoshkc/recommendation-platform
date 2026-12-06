import { MoreHorizontal, Pencil, Trash2, Users } from 'lucide-react'

import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'

export type RecruiterJob = {
  id: string
  title: string
  postedDate: string
  vacancies: number
  jobType: 'Remote' | 'On Site' | 'Hybrid'
  experience: string
  salaryRange: string
  deadline: string
  applicants: number
  status: 'Active' | 'Closed'
}

export function JobActionsMenu({
  jobTitle,
  jobId,
  onEdit,
}: {
  jobTitle: string
  jobId: string
  onEdit: (jobId: string) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label={`Actions for ${jobTitle}`}
          />
        }
      >
        <MoreHorizontal aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem
            className="min-h-11 cursor-pointer"
            onClick={() => {
              onEdit(jobId)
            }}
          >
            <Pencil aria-hidden="true" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem className="min-h-11 cursor-pointer">
            <Users aria-hidden="true" />
            View applicants
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            className="min-h-11 cursor-pointer"
          >
            <Trash2 aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function RecruiterJobCard({
  job,
  postedDate,
  deadline,
  onEdit,
}: {
  job: RecruiterJob
  postedDate: string
  deadline: string
  onEdit?: (jobId: string) => void
}) {
  return (
    <Card className="gap-0">
      <CardHeader className="flex flex-row items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <CardTitle className="text-base leading-snug">{job.title}</CardTitle>
          <CardDescription className="mt-1">
            Posted {postedDate}
          </CardDescription>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge variant={job.status === 'Active' ? 'secondary' : 'outline'}>
            {job.status}
          </Badge>
          {onEdit && (
            <JobActionsMenu
              jobTitle={job.title}
              jobId={job.id}
              onEdit={onEdit}
            />
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <div>
            <dt className="text-xs text-muted-foreground">Vacancies</dt>
            <dd className="mt-1 text-sm font-medium">{job.vacancies}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Job type</dt>
            <dd className="mt-1 text-sm font-medium">{job.jobType}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Experience</dt>
            <dd className="mt-1 text-sm font-medium">{job.experience}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Applicants</dt>
            <dd className="mt-1 text-sm font-medium">{job.applicants}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Salary range</dt>
            <dd className="mt-1 text-sm font-medium [overflow-wrap:anywhere]">
              {job.salaryRange}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Deadline</dt>
            <dd className="mt-1 text-sm font-medium">{deadline}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}
