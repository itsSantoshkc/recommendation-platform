import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '#/components/ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { RegistrationCard } from '#/components/registration-card'
import { RegistrationInputField } from '#/components/registration-input-field'

const companySizes = [
  '0-50',
  '50-100',
  '100-500',
  '500-1000',
  '1000-10000',
  '10000+',
] as const

const recruiterSchema = z
  .object({
    companyName: z.string().trim().min(1, 'Enter your company name.'),
    workEmail: z.string().trim().email('Enter a valid work email address.'),
    firstName: z.string().trim().min(1, 'Enter your first name.'),
    lastName: z.string().trim().min(1, 'Enter your last name.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters.'),
    phoneNumber: z.string().regex(/^\d{10}$/, 'Enter a 10-digit phone number.'),
    location: z.string().trim().min(1, 'Enter your company location.'),
    companySize: z
      .string()
      .min(1, 'Select your company size.')
      .pipe(z.enum(companySizes)),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })

type RecruiterFormValues = z.input<typeof recruiterSchema>
type RecruiterValues = z.output<typeof recruiterSchema>

export function RecruiterRegistrationForm() {
  const [submitMessage, setSubmitMessage] = useState('')
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<RecruiterFormValues, unknown, RecruiterValues>({
    resolver: zodResolver(recruiterSchema),
    mode: 'onBlur',
    defaultValues: {
      companyName: '',
      workEmail: '',
      firstName: '',
      lastName: '',
      password: '',
      confirmPassword: '',
      phoneNumber: '',
      location: '',
      companySize: '',
    },
  })

  const onSubmit = () => {
    setSubmitMessage(
      'Your form is valid, but registration is not connected yet.',
    )
  }

  return (
    <RegistrationCard
      title="Create a recruiter account"
      description="Set up your company profile to start finding candidates."
    >
      <form
        noValidate
        className="flex flex-col gap-6"
        onInput={() => setSubmitMessage('')}
        onSubmit={handleSubmit(onSubmit)}
      >
        <FieldGroup className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <RegistrationInputField
            id="companyName"
            label="Company name"
            autoComplete="organization"
            registration={register('companyName')}
            error={errors.companyName}
          />
          <RegistrationInputField
            id="workEmail"
            label="Work email address"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            registration={register('workEmail')}
            error={errors.workEmail}
          />
          <RegistrationInputField
            id="firstName"
            label="First name"
            autoComplete="given-name"
            registration={register('firstName')}
            error={errors.firstName}
          />
          <RegistrationInputField
            id="lastName"
            label="Last name"
            autoComplete="family-name"
            registration={register('lastName')}
            error={errors.lastName}
          />
          <RegistrationInputField
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            registration={register('password')}
            error={errors.password}
          />
          <RegistrationInputField
            id="confirmPassword"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            registration={register('confirmPassword')}
            error={errors.confirmPassword}
          />
          <RegistrationInputField
            id="phoneNumber"
            label="Phone number"
            type="tel"
            autoComplete="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit phone number"
            registration={register('phoneNumber')}
            error={errors.phoneNumber}
          />
          <RegistrationInputField
            id="location"
            label="Location"
            autoComplete="address-level2"
            placeholder="City, country"
            registration={register('location')}
            error={errors.location}
          />
          <Field
            className="sm:col-span-2"
            data-invalid={Boolean(errors.companySize)}
          >
            <FieldLabel htmlFor="companySize">Company size</FieldLabel>
            <Controller
              name="companySize"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value || null}
                  onValueChange={(value) => {
                    field.onChange(value ?? '')
                    field.onBlur()
                  }}
                >
                  <SelectTrigger
                    id="companySize"
                    ref={field.ref}
                    className="h-11 w-full"
                    aria-invalid={Boolean(errors.companySize)}
                    aria-describedby={
                      errors.companySize ? 'companySize-error' : undefined
                    }
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Select the number of users" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {companySizes.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size} users
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError
              id="companySize-error"
              errors={errors.companySize ? [errors.companySize] : undefined}
            />
          </Field>
        </FieldGroup>
        <Button type="submit" size="lg" className="h-11 w-full">
          Create account
        </Button>
        {submitMessage && (
          <p
            role="status"
            className="-mt-3 text-center text-sm text-muted-foreground"
          >
            {submitMessage}
          </p>
        )}
      </form>
    </RegistrationCard>
  )
}
