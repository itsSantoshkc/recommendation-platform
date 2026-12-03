import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { RegistrationCard } from './RegistrationCard'
import { RegistrationInputField } from './RegistrationInputField'

const jobSeekerSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Enter your first name.'),
    lastName: z.string().trim().min(1, 'Enter your last name.'),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    address: z.string().trim().min(1, 'Enter your address.'),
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
  const navigate = useNavigate()
  const [submitMessage, setSubmitMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<JobSeekerValues>({
    // unchanged
  })

  const onSubmit = async (values: JobSeekerValues) => {
    setSubmitMessage('')
    setIsSubmitting(true)

    try {
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/auth/user/register`,
        {
          name: `${values.firstName} ${values.lastName}`.trim(),
          email: values.email,
          password: values.password,
        },
        { withCredentials: true },
      )

      // if (await res.data) {
      //   const res = await axios.post(
      //     `${import.meta.env.VITE_API_BASE_URL}/profile`,
      //     {
      //       name: `${values.firstName} ${values.lastName}`.trim(),
      //       email: values.email,
      //       password: values.password,
      //     },
      //     { withCredentials: true },
      //   )
      // }

      navigate({ to: '/' }) // use your real route
    } catch (error) {
      console.error('Unable to register', error)
      const responseMessage =
        axios.isAxiosError<{ message?: string }>(error) &&
        error.response?.data?.message
      setSubmitMessage(
        typeof responseMessage === 'string'
          ? responseMessage
          : 'Unable to register right now. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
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
            id="address"
            label="Address"
            type="text"
            inputMode="text"
            placeholder="Enter Your Address"
            registration={register('address')}
            error={errors.address}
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
        <Button
          type="submit"
          size="lg"
          className="h-11 w-full"
          disabled={isSubmitting}
        >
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
