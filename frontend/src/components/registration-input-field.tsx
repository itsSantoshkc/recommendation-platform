import type { ComponentProps } from 'react'
import type {
  FieldError as FormFieldError,
  UseFormRegisterReturn,
} from 'react-hook-form'

import { Field, FieldError, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'

type RegistrationInputFieldProps = {
  autoComplete?: ComponentProps<typeof Input>['autoComplete']
  className?: string
  error?: FormFieldError
  id: string
  inputMode?: ComponentProps<typeof Input>['inputMode']
  label: string
  maxLength?: number
  placeholder?: string
  registration: UseFormRegisterReturn
  type?: ComponentProps<typeof Input>['type']
}

export function RegistrationInputField({
  autoComplete,
  className,
  error,
  id,
  inputMode,
  label,
  maxLength,
  placeholder,
  registration,
  type = 'text',
}: RegistrationInputFieldProps) {
  const errorId = `${id}-error`

  return (
    <Field className={className} data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        {...registration}
        id={id}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="h-11"
      />
      <FieldError id={errorId} errors={error ? [error] : undefined} />
    </Field>
  )
}
