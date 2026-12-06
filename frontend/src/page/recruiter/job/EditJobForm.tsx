import { useEffect, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { CheckCircle2, X } from 'lucide-react'
import ReactQuill from 'react-quill-new'
import { z } from 'zod'

import { JobApi } from '#/api/JobApi'
import type { JobPayload } from '#/api/JobApi'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { useToast } from '#/components/ui/use-toast'
import 'react-quill-new/dist/quill.snow.css'
import { authClient } from '#/lib/auth-client.ts'
import axios from 'axios'

const jobTypes = ['Remote', 'On Site', 'Hybrid'] as const
const qualifications = [
  'Any',
  'Undergraduate',
  'Graduate',
  'Post doctorate',
] as const
const skillOptions = [
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'Python',
  'Java',
  'SQL',
  'AWS',
  'Docker',
  'Figma',
  'Data analysis',
  'Project management',
]

const jobSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  experience: z.string().min(1, 'Experience is required'),
  jobType: z.enum(['On Site', 'Remote', 'Hybrid']),
  location: z.string().min(2, 'Location is required'),
  numberOfVacancies: z.number().int().min(1, 'At least 1 vacancy'),
  educationalQualification: z.string().min(1, 'Select a qualification'),
  skills: z.array(z.string()).min(1, 'Add at least one skill'),
  description: z.string().min(20, 'Description is too short'),
  applicationDeadline: z.string().min(1, 'Deadline is required'),
  salary: z.string().min(1, 'Salary is required'),
})
type JobFormValues = z.infer<typeof jobSchema>

const initialValues: JobFormValues = {
  title: '',
  experience: '',
  jobType: 'Remote',
  location: '',
  numberOfVacancies: 1,
  educationalQualification: 'Any',
  skills: [],
  description: '',
  applicationDeadline: '',
  salary: '',
}

type EditJobFormProps = {
  jobId: string
}

function getMinimumDeadline() {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)

  const year = tomorrow.getFullYear()
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0')
  const day = String(tomorrow.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function EditJobForm({ jobId }: EditJobFormProps) {
  const { data: session } = authClient.useSession()
  const editorRef = useRef<ReactQuill | null>(null)
  const [customSkill, setCustomSkill] = useState('')
  const [submissionError, setSubmissionError] = useState('')
  const [submissionSuccess, setSubmissionSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [jobData, setJobData] = useState<JobFormValues | null>(null)

  const {
    clearErrors,
    control,
    formState: { errors },
    getValues,
    handleSubmit,
    register,
    reset,
    setValue,
    watch,
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobSchema),
    mode: 'onBlur',
    defaultValues: initialValues,
  })
  const selectedSkills = watch('skills')
  const navigate = useNavigate({ from: '/recruiter/job' })
  const { toast } = useToast()

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const job = await JobApi.get(jobId)
        const values: JobFormValues = {
          title: job.title,
          experience: job.experience,
          jobType: job.jobType as 'On Site' | 'Remote' | 'Hybrid',
          location: job.location,
          numberOfVacancies: job.numberOfVacancies,
          educationalQualification: job.educationalQualification,
          skills: job.skills,
          description: job.description,
          applicationDeadline: job.applicationDeadline,
          salary: job.salary,
        }
        setJobData(values)
        reset(values)
      } catch (error) {
        console.error('Failed to load job:', error)
        setSubmissionError('Failed to load job details.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchJob()
  }, [jobId])

  useEffect(() => {
    const editingArea = editorRef.current?.editingAreaRef.current
    if (!(editingArea instanceof HTMLElement)) return

    const editor = editingArea.querySelector<HTMLElement>('.ql-editor')
    if (!editor) return

    editor.id = 'jobDescriptionInput'
    editor.setAttribute('role', 'textbox')
    editor.setAttribute('aria-label', 'Job description')
    editor.setAttribute('aria-multiline', 'true')

    if (errors.description) {
      editor.setAttribute('aria-invalid', 'true')
      editor.setAttribute('aria-describedby', 'description-error')
    } else {
      editor.removeAttribute('aria-invalid')
      editor.removeAttribute('aria-describedby')
    }
  }, [errors.description])

  const addSkill = (skill: string) => {
    const normalizedSkill = skill.trim()
    if (!normalizedSkill) return

    const currentSkills = getValues('skills')
    if (
      !currentSkills.some(
        (selectedSkill) =>
          selectedSkill.toLocaleLowerCase() ===
          normalizedSkill.toLocaleLowerCase(),
      )
    ) {
      setValue('skills', [...currentSkills, normalizedSkill], {
        shouldDirty: true,
        shouldValidate: true,
      })
    }

    clearErrors('skills')
  }

  const removeSkill = (skillToRemove: string) => {
    setValue(
      'skills',
      getValues('skills').filter((skill) => skill !== skillToRemove),
      { shouldDirty: true, shouldValidate: true },
    )
  }

  const onSubmit = async (values: JobFormValues) => {
    setSubmissionError('')
    setSubmissionSuccess('')

    const companyId = session?.user.id
    if (!companyId) {
      setSubmissionError('You must be signed in to update a job.')
      return
    }

    setIsSubmitting(true)
    try {
      const payload: JobPayload = { ...values, company_id: companyId }
      await JobApi.update(jobId, payload)

      toast({
        title: 'Job updated successfully',
        description: 'Your job post has been updated.',
        action: <CheckCircle2 size={18} strokeWidth={2} className="text-green-600" />,
      })
      navigate({ to: '/recruiter/job' })
    } catch (error) {
      console.error('Unable to update job post', error)

      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message
        setSubmissionError(
          Array.isArray(message)
            ? message.join(', ')
            : (message ??
                'We could not update your job post. Please try again.'),
        )
      } else {
        setSubmissionError(
          'We could not update your job post. Please try again.',
        )
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetSubmissionMessages = () => {
    setSubmissionError('')
    setSubmissionSuccess('')
  }

  if (isLoading || !jobData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Loading job details…</p>
      </div>
    )
  }

  return (
    <form
      className="flex flex-col gap-6"
      noValidate
      onChange={resetSubmissionMessages}
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col gap-6">
        <section aria-labelledby="job-details-heading">
          <h2
            id="job-details-heading"
            className="mb-4 text-lg font-semibold tracking-tight"
          >
            Job details
          </h2>
          <FieldGroup className="grid gap-5 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.title)}>
              <FieldLabel htmlFor="title">Job title</FieldLabel>
              <Input
                {...register('title')}
                id="title"
                placeholder="e.g. Senior Product Designer"
                className="h-11"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'title-error' : undefined}
              />
              <FieldError
                id="title-error"
                errors={errors.title ? [errors.title] : undefined}
              />
            </Field>

            <Field data-invalid={Boolean(errors.experience)}>
              <FieldLabel htmlFor="experience">Experience</FieldLabel>
              <Input
                {...register('experience')}
                id="experience"
                placeholder="e.g. 3+ years"
                className="h-11"
                aria-invalid={Boolean(errors.experience)}
                aria-describedby={
                  errors.experience ? 'experience-error' : undefined
                }
              />
              <FieldError
                id="experience-error"
                errors={errors.experience ? [errors.experience] : undefined}
              />
            </Field>

            <Field data-invalid={Boolean(errors.jobType)}>
              <FieldLabel htmlFor="jobType">Job type</FieldLabel>
              <Controller
                name="jobType"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value ?? '')
                      field.onBlur()
                    }}
                  >
                    <SelectTrigger
                      id="jobType"
                      ref={field.ref}
                      className="h-11 w-full"
                      aria-invalid={Boolean(errors.jobType)}
                      aria-describedby={
                        errors.jobType ? 'jobType-error' : undefined
                      }
                      onBlur={field.onBlur}
                    >
                      <SelectValue placeholder="Choose a job type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {jobTypes.map((jobType) => (
                          <SelectItem key={jobType} value={jobType}>
                            {jobType}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError
                id="jobType-error"
                errors={errors.jobType ? [errors.jobType] : undefined}
              />
            </Field>

            <Field data-invalid={Boolean(errors.location)}>
              <FieldLabel htmlFor="location">Location</FieldLabel>
              <Input
                {...register('location')}
                id="location"
                placeholder="City, country or region"
                className="h-11"
                aria-invalid={Boolean(errors.location)}
                aria-describedby={
                  errors.location ? 'location-error' : undefined
                }
              />
              <FieldError
                id="location-error"
                errors={errors.location ? [errors.location] : undefined}
              />
            </Field>
          </FieldGroup>
        </section>

        <section aria-labelledby="requirements-heading">
          <h2
            id="requirements-heading"
            className="mb-4 text-lg font-semibold tracking-tight"
          >
            Requirements
          </h2>
          <FieldGroup className="grid gap-5 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.numberOfVacancies)}>
              <FieldLabel htmlFor="numberOfVacancies">
                Number of vacancies
              </FieldLabel>
              <Input
                {...register('numberOfVacancies', { valueAsNumber: true })}
                id="numberOfVacancies"
                type="number"
                min={1}
                step={1}
                className="h-11"
                aria-invalid={Boolean(errors.numberOfVacancies)}
                aria-describedby={
                  errors.numberOfVacancies
                    ? 'numberOfVacancies-error'
                    : undefined
                }
              />
              <FieldError
                id="numberOfVacancies-error"
                errors={
                  errors.numberOfVacancies ? [errors.numberOfVacancies] : undefined
                }
              />
            </Field>

            <Field data-invalid={Boolean(errors.educationalQualification)}>
              <FieldLabel htmlFor="educationalQualification">
                Educational qualification
              </FieldLabel>
              <Controller
                name="educationalQualification"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value ?? '')
                      field.onBlur()
                    }}
                  >
                    <SelectTrigger
                      id="educationalQualification"
                      ref={field.ref}
                      className="h-11 w-full"
                      aria-invalid={Boolean(errors.educationalQualification)}
                      aria-describedby={
                        errors.educationalQualification
                          ? 'educationalQualification-error'
                          : undefined
                      }
                      onBlur={field.onBlur}
                    >
                      <SelectValue placeholder="Choose a qualification" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {qualifications.map((qualification) => (
                          <SelectItem key={qualification} value={qualification}>
                            {qualification}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError
                id="educationalQualification-error"
                errors={
                  errors.educationalQualification
                    ? [errors.educationalQualification]
                    : undefined
                }
              />
            </Field>

            <Field
              className="sm:col-span-2"
              data-invalid={Boolean(errors.skills)}
            >
              <FieldLabel htmlFor="skillSelector">Skills</FieldLabel>
              <Controller
                name="skills"
                control={control}
                render={({ field }) => (
                  <Select
                    value=""
                    onValueChange={(value) => {
                      if (value) addSkill(value)
                      field.onBlur()
                    }}
                  >
                    <SelectTrigger
                      id="skillSelector"
                      className="h-11 w-full"
                      aria-invalid={Boolean(errors.skills)}
                      aria-describedby={
                        errors.skills ? 'skills-error' : 'skills-help'
                      }
                    >
                      <SelectValue placeholder="Choose a skill to add" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {skillOptions.map((skill) => (
                          <SelectItem key={skill} value={skill}>
                            {skill}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />

              <FieldDescription id="skills-help">
                Pick from the list or add a custom skill below.
              </FieldDescription>

              <Field data-invalid={Boolean(errors.skills)}>
                <FieldLabel htmlFor="customSkill">
                  Add a custom skill
                </FieldLabel>
                <Input
                  id="customSkill"
                  value={customSkill}
                  onChange={(event) => setCustomSkill(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      addSkill(customSkill)
                      setCustomSkill('')
                    }
                  }}
                  placeholder="Type a skill and press Enter"
                  className="h-11"
                />
                <div className="flex">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="h-11 w-fit"
                    disabled={!customSkill.trim()}
                    onClick={() => {
                      addSkill(customSkill)
                      setCustomSkill('')
                    }}
                  >
                    Add skill
                  </Button>
                </div>
              </Field>

              {selectedSkills.length > 0 && (
                <div
                  aria-label="Selected skills"
                  className="flex flex-wrap gap-2"
                >
                  {selectedSkills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="h-11 gap-1.5 rounded-full pl-3 pr-1 text-sm"
                    >
                      {skill}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-9 rounded-full"
                        aria-label={`Remove ${skill}`}
                        onClick={() => removeSkill(skill)}
                      >
                        <X aria-hidden="true" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              )}
              <FieldError
                id="skills-error"
                errors={errors.skills ? [errors.skills] : undefined}
              />
            </Field>
          </FieldGroup>
        </section>

        <section aria-labelledby="description-heading">
          <h2
            id="description-heading"
            className="mb-4 text-lg font-semibold tracking-tight"
          >
            Job description
          </h2>
          <Field data-invalid={Boolean(errors.description)}>
            <FieldLabel htmlFor="jobDescriptionInput">Description</FieldLabel>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <div
                  id="jobDescriptionWrapper"
                  className="job-description-editor"
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={
                    errors.description ? 'description-error' : undefined
                  }
                >
                  <ReactQuill
                    ref={editorRef}
                    theme="snow"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={() => field.onBlur()}
                    placeholder="Describe the role, responsibilities, and what makes this opportunity exciting."
                  />
                </div>
              )}
            />
            <FieldError
              id="description-error"
              errors={errors.description ? [errors.description] : undefined}
            />
          </Field>
        </section>

        <section aria-labelledby="compensation-heading">
          <h2
            id="compensation-heading"
            className="mb-4 text-lg font-semibold tracking-tight"
          >
            Compensation & application
          </h2>
          <FieldGroup className="grid gap-5 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.salary)}>
              <FieldLabel htmlFor="salary">Salary</FieldLabel>
              <Input
                {...register('salary')}
                id="salary"
                placeholder="E.g. 5000,5000-7000,Negotiable,Not Disclosed"
                className="h-11"
                aria-invalid={Boolean(errors.salary)}
                aria-describedby={errors.salary ? 'salary-error' : undefined}
              />
              <FieldDescription>
                Enter a range, a fixed amount, or a salary status.
              </FieldDescription>
              <FieldError
                id="salary-error"
                errors={errors.salary ? [errors.salary] : undefined}
              />
            </Field>

            <Field data-invalid={Boolean(errors.applicationDeadline)}>
              <FieldLabel htmlFor="applicationDeadline">
                Application deadline
              </FieldLabel>
              <Input
                {...register('applicationDeadline')}
                id="applicationDeadline"
                type="date"
                min={getMinimumDeadline()}
                className="h-11"
                aria-invalid={Boolean(errors.applicationDeadline)}
                aria-describedby={
                  errors.applicationDeadline
                    ? 'applicationDeadline-error'
                    : undefined
                }
              />
              <FieldDescription>
                The deadline must be at least one day from today.
              </FieldDescription>
              <FieldError
                id="applicationDeadline-error"
                errors={
                  errors.applicationDeadline
                    ? [errors.applicationDeadline]
                    : undefined
                }
              />
            </Field>
          </FieldGroup>
        </section>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div aria-live="polite" className="text-sm">
          {submissionError && (
            <p role="alert" className="text-destructive">
              {submissionError}
            </p>
          )}
          {submissionSuccess && (
            <p role="status" className="text-muted-foreground">
              {submissionSuccess}
            </p>
          )}
        </div>
        <Button
          type="submit"
          size="lg"
          className="h-11 min-w-36"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Updating…' : 'Update job'}
        </Button>
      </div>
    </form>
  )
}
