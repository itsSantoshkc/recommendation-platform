import { useNavigate } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'

export function RegistrationRoleDialog() {
  const navigate = useNavigate()

  return (
    <Dialog open>
      <DialogContent showCloseButton={false} className="gap-6 p-6 sm:max-w-md">
        <DialogHeader>
          <p className="text-sm font-medium text-muted-foreground">
            Job Recommendation
          </p>
          <DialogTitle className="text-xl">
            Choose your account type
          </DialogTitle>
          <DialogDescription>
            Select how you plan to use the platform to continue registration.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          <Button
            type="button"
            size="lg"
            className="h-12 w-full"
            onClick={() => navigate({ to: '/register/job-seeker' })}
          >
            Job Seeker
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="h-12 w-full"
            onClick={() => navigate({ to: '/register/recruiter' })}
          >
            Recruiter
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
