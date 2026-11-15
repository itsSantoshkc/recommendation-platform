import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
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

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

type LoginValues = z.infer<typeof loginSchema>

export function LoginForm() {
  const [submitMessage, setSubmitMessage] = useState('')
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

  const onSubmit = () => {
    setSubmitMessage('Your form is valid, but sign-in is not connected yet.')
  }

  return (
    <Card className="w-full max-w-md shadow-lg shadow-foreground/5">
      <CardHeader className="gap-2 px-6 pt-8 sm:px-8">
        <p className="text-sm font-medium text-muted-foreground">
          Job Recommendation
        </p>
        <CardTitle className="text-2xl">
          <h1>Welcome back</h1>
        </CardTitle>
        <CardDescription>
          Sign in to continue finding opportunities that fit you.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6 sm:px-8">
        <form
          className="flex flex-col gap-6"
          noValidate
          onInput={() => setSubmitMessage('')}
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
          <Button type="submit" size="lg" className="h-11 w-full">
            Sign in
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
      </CardContent>
      <CardFooter className="justify-center px-6 py-5 sm:px-8">
        <FieldDescription className="text-center">
          Don&apos;t have an account?{' '}
          <Link
            to="/registration"
            className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            Create an account
          </Link>
        </FieldDescription>
      </CardFooter>
    </Card>
  )
}
