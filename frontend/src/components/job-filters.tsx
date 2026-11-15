import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { FaFilter } from 'react-icons/fa6'

import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { experienceLevels, jobTypes } from '#/lib/jobs'
import type { JobSearchParams } from '#/lib/jobs'

export type JobFilterValues = {
  title: string
  location: string
  experience: string
  jobType: string
}

type JobFiltersProps = {
  filters: JobFilterValues
  onApply: (filters: JobSearchParams) => void
}

export function JobFilters({ filters, onApply }: JobFiltersProps) {
  const [values, setValues] = useState(filters)

  useEffect(() => {
    setValues(filters)
  }, [filters])

  function updateValue(key: keyof JobFilterValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply({
      title: values.title.trim() || undefined,
      location: values.location.trim() || undefined,
      experience: experienceLevels.find(
        (experience) => experience === values.experience,
      ),
      jobType: jobTypes.find((jobType) => jobType === values.jobType),
    })
  }

  function handleReset() {
    const emptyFilters = {
      title: '',
      location: '',
      experience: '',
      jobType: '',
    }
    setValues(emptyFilters)
    onApply({
      title: undefined,
      location: undefined,
      experience: undefined,
      jobType: undefined,
    })
  }

  return (
    <Card>
      <CardHeader className="grid-cols-[1fr_auto] items-center">
        <CardTitle className="flex items-center gap-2">
          <FaFilter aria-hidden="true" className="size-4 text-primary" />
          Filters
        </CardTitle>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="min-h-11"
        >
          Clear
        </Button>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-title">Job title</Label>
            <Input
              id="filter-title"
              className="h-11"
              placeholder="e.g. Data Analyst"
              value={values.title}
              onChange={(event) =>
                updateValue('title', event.currentTarget.value)
              }
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-location">Location</Label>
            <Input
              id="filter-location"
              className="h-11"
              placeholder="City, state, or remote"
              value={values.location}
              onChange={(event) =>
                updateValue('location', event.currentTarget.value)
              }
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-experience">Experience</Label>
            <Select
              value={values.experience || 'any'}
              onValueChange={(value) =>
                updateValue('experience', value === 'any' ? '' : (value ?? ''))
              }
            >
              <SelectTrigger id="filter-experience" className="h-11 w-full">
                <SelectValue placeholder="Any experience" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="any">Any experience</SelectItem>
                  {experienceLevels.map((experience) => (
                    <SelectItem key={experience} value={experience}>
                      {experience}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="filter-job-type">Job type</Label>
            <Select
              value={values.jobType || 'any'}
              onValueChange={(value) =>
                updateValue('jobType', value === 'any' ? '' : (value ?? ''))
              }
            >
              <SelectTrigger id="filter-job-type" className="h-11 w-full">
                <SelectValue placeholder="Any job type" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="any">Any job type</SelectItem>
                  {jobTypes.map((jobType) => (
                    <SelectItem key={jobType} value={jobType}>
                      {jobType}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="min-h-11 w-full gap-2">
            <FaFilter
              aria-hidden="true"
              className="size-4"
              data-icon="inline-start"
            />
            Apply filters
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
