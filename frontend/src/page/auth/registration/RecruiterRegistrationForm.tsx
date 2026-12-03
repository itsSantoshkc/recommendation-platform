import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'

import { RegistrationCard } from './RegistrationCard'
import { RegistrationInputField } from './RegistrationInputField'
import { useNavigate } from '@tanstack/react-router'
import axios from 'axios'

const recruiterSchema = z
  .object({
    companyName: z.string().trim().min(1, 'Enter your company name.'),
    workEmail: z.string().trim().email('Enter a valid work email address.'),

    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters.'),
    phoneNumber: z.string().regex(/^\d{10}$/, 'Enter a 10-digit phone number.'),
    address: z.string().trim().min(1, 'Enter your company address.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })

type RecruiterFormValues = z.input<typeof recruiterSchema>
type RecruiterValues = z.output<typeof recruiterSchema>

export function RecruiterRegistrationForm() {
  const navigate = useNavigate()
  const [submitMessage, setSubmitMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<RecruiterFormValues, unknown, RecruiterValues>({
    resolver: zodResolver(recruiterSchema),
    mode: 'onBlur',
    defaultValues: {
      companyName: '',
      workEmail: '',
      password: '',
      confirmPassword: '',
      phoneNumber: '',
      address: '',
    },
  })

  const onSubmit = async (values: RecruiterValues) => {
    setSubmitMessage('')
    setIsSubmitting(true)

    try {
      console.log('Submitting')
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/auth/company/register`,
        {
          companyName: values.companyName.trim(),
          email: values.workEmail,
          password: values.password,
          phone: values.phoneNumber,
          address: values.address,
        },
        { withCredentials: true },
      )

      navigate({ to: '/recruiter/dashboard' })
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
            id="address"
            label="Address"
            autoComplete="address-level2"
            placeholder="City, country"
            registration={register('address')}
            error={errors.address}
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
