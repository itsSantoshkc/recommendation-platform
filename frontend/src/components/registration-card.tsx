import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { FieldDescription } from '#/components/ui/field'

type RegistrationCardProps = {
  children: ReactNode
  description: string
  title: string
}

export function RegistrationCard({
  children,
  description,
  title,
}: RegistrationCardProps) {
  return (
    <Card className="w-full max-w-3xl shadow-lg shadow-foreground/5">
      <CardHeader className="gap-2 px-6 pt-8 sm:px-8">
        <p className="text-sm font-medium text-muted-foreground">
          Job Recommendation
        </p>
        <CardTitle className="text-2xl">
          <h1>{title}</h1>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="px-6 sm:px-8">{children}</CardContent>
      <CardFooter className="justify-center px-6 py-5 sm:px-8">
        <FieldDescription className="text-center">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            Log in
          </Link>
        </FieldDescription>
      </CardFooter>
    </Card>
  )
}
