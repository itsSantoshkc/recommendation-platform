import type { ComponentProps } from 'react'
import { Controller } from 'react-hook-form'
import type { Control, Path, UseFormRegister } from 'react-hook-form'
import { FaPlus, FaXmark } from 'react-icons/fa6'

import { Button } from '#/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Textarea } from '#/components/ui/textarea'
import type { ResumeData } from '../schema/resume-data'

type ResumeTextFieldProps = {
  label: string
  name: Path<ResumeData>
  register: UseFormRegister<ResumeData>
  type?: ComponentProps<typeof Input>['type']
  placeholder?: string
}

export function ResumeTextField({
  label,
  name,
  register,
  type = 'text',
  placeholder,
}: ResumeTextFieldProps) {
  const id = `resume-${name.replaceAll('.', '-')}`

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        {...register(name)}
        id={id}
        type={type}
        placeholder={placeholder}
        className="h-11"
      />
    </Field>
  )
}

type ResumeTextareaFieldProps = {
  label: string
  name: Path<ResumeData>
  register: UseFormRegister<ResumeData>
  rows?: number
  placeholder?: string
}

export function ResumeTextareaField({
  label,
  name,
  register,
  rows = 4,
  placeholder,
}: ResumeTextareaFieldProps) {
  const id = `resume-${name.replaceAll('.', '-')}`

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea
        {...register(name)}
        id={id}
        rows={rows}
        placeholder={placeholder}
      />
    </Field>
  )
}

type StringListPath =
  | `experience.${number}.bullets`
  | `education.${number}.bullets`
  | `projects.${number}.techStack`
  | `projects.${number}.bullets`
  | `skills.${number}.items`

type StringListFieldProps = {
  control: Control<ResumeData>
  label: string
  name: StringListPath
  placeholder: string
}

export function StringListField({
  control,
  label,
  name,
  placeholder,
}: StringListFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field>
          <FieldLabel>{label}</FieldLabel>
          <FieldGroup>
            {field.value.map((value, index) => (
              <div key={`${name}-${index}`} className="flex items-center gap-2">
                <Input
                  aria-label={`${label} ${index + 1}`}
                  value={value}
                  placeholder={placeholder}
                  onChange={(event) => {
                    const next = [...field.value]
                    next[index] = event.target.value
                    field.onChange(next)
                  }}
                  className="h-11"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${label.toLowerCase()} ${index + 1}`}
                  onClick={() =>
                    field.onChange(
                      field.value.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                >
                  <FaXmark aria-hidden="true" />
                </Button>
              </div>
            ))}
          </FieldGroup>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-10 w-fit"
            onClick={() => field.onChange([...field.value, ''])}
          >
            <FaPlus aria-hidden="true" data-icon="inline-start" />
            Add {label.toLowerCase()}
          </Button>
        </Field>
      )}
    />
  )
}
