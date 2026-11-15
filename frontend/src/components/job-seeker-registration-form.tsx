import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { RegistrationCard } from '#/components/registration-card'
import { RegistrationInputField } from '#/components/registration-input-field'

const jobSeekerSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Enter your first name.'),
    lastName: z.string().trim().min(1, 'Enter your last name.'),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters.'),
    phoneNumber: z.string().regex(/^\d{10}$/, 'Enter a 10-digit phone number.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })

type JobSeekerValues = z.infer<typeof jobSeekerSchema>

export function JobSeekerRegistrationForm() {
  const [submitMessage, setSubmitMessage] = useState('')
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<JobSeekerValues>({
    resolver: zodResolver(jobSeekerSchema),
    mode: 'onBlur',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      phoneNumber: '',
    },
  })

  const onSubmit = () => {
    setSubmitMessage(
      'Your form is valid, but registration is not connected yet.',
    )
  }

  return (
    <RegistrationCard
      title="Create a job seeker account"
      description="Tell us a little about yourself to get started."
    >
      <form
        noValidate
        className="flex flex-col gap-6"
        onInput={() => setSubmitMessage('')}
        onSubmit={handleSubmit(onSubmit)}
      >
        <FieldGroup className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
            className="sm:col-span-2"
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            registration={register('email')}
            error={errors.email}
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
            className="sm:col-span-2"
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
