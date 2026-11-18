import { RegistrationPage } from '#/page/auth/registration/RegistrationPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/registration')({
  component: RegistrationPage,
})
