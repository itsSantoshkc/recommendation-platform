import { RecruiterRegistrationPage } from '#/page/auth/registration/RecruiterRegistrationPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/register/recruiter')({
  component: RecruiterRegistrationPage,
})
