import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { refreshAccessToken } from '#/lib/auth-token'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

type LoginValues = z.infer<typeof loginSchema>

type LoginRole = 'job-seeker' | 'recruiter'

type LoginFormProps = {
  role: LoginRole
}

export function LoginForm({ role }: LoginFormProps) {
  const navigate = useNavigate()
  const [submissionError, setSubmissionError] = useState('')
  const [submissionSuccess, setSubmissionSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const isRecruiter = role === 'recruiter'
  const roleLabel = isRecruiter ? 'Recruiter' : 'Job Seeker'

  const onSubmit = async (values: LoginValues) => {
    setSubmissionError('')
    setSubmissionSuccess('')
    setIsSubmitting(true)
    console.log(isRecruiter)

    try {
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/auth/${isRecruiter ? 'company' : 'user'}/login`,
        { email: values.email, password: values.password },
        { withCredentials: true }, // required so the session cookie is stored
      )

      // Rotate the in-memory JWT from the better-auth session cookie so
      // authorised API calls (e.g. creating a job) carry a Bearer token.
      await refreshAccessToken()

      setSubmissionSuccess('You are signed in successfully.')
      navigate({ to: isRecruiter ? '/recruiter/dashboard' : '/' })
    } catch (error) {
      console.error('Unable to sign in', error)
      const responseMessage =
        axios.isAxiosError<{ message?: string }>(error) &&
        error.response?.data?.message
      setSubmissionError(
        typeof responseMessage === 'string'
          ? responseMessage
          : 'Unable to sign in right now. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-md shadow-lg shadow-foreground/5">
      <CardHeader className="gap-2 px-6 pt-8 sm:px-8">
        <p className="text-sm font-medium text-muted-foreground">
          Job Recommendation
        </p>
        <CardTitle className="text-2xl">
          <h1>Welcome back, {roleLabel}</h1>
        </CardTitle>
        <CardDescription>
          {isRecruiter
            ? 'Sign in to manage your company and find the right candidates.'
            : 'Sign in to continue finding opportunities that fit you.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6 sm:px-8">
        <form
          className="flex flex-col gap-6"
          noValidate
          onInput={() => {
            setSubmissionError('')
            setSubmissionSuccess('')
          }}
          onSubmit={handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <Field data-invalid={Boolean(errors.email)}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                {...register('email')}
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
                className="h-11"
              />
              <FieldError id="email-error" errors={[errors.email]} />
            </Field>
            <Field data-invalid={Boolean(errors.password)}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                {...register('password')}
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? 'password-error' : undefined
                }
                className="h-11"
              />
              <FieldError id="password-error" errors={[errors.password]} />
            </Field>
          </FieldGroup>
          <Button
            type="submit"
            size="lg"
            className="h-11 w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </Button>
          {submissionError && (
            <p
              role="alert"
              className="-mt-3 text-center text-sm text-destructive"
            >
              {submissionError}
            </p>
          )}
          {submissionSuccess && (
            <p
              role="status"
              className="-mt-3 text-center text-sm text-muted-foreground"
            >
              {submissionSuccess}
            </p>
          )}
        </form>
      </CardContent>
      <CardFooter className="justify-center px-6 py-5 sm:px-8">
        <FieldDescription className="text-center">
          Don&apos;t have an account?{' '}
          <Link
            to={isRecruiter ? '/register/recruiter' : '/register/job-seeker'}
            className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            Create a {isRecruiter ? 'recruiter' : 'job seeker'} account
          </Link>
        </FieldDescription>
      </CardFooter>
    </Card>
  )
}
