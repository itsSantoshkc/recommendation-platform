import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import axios from 'axios'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
} from '#/components/ui/field'
import { Mail, Phone, MapPin, User } from 'lucide-react'

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Enter a valid email address.'),
  phone: z.string().trim().max(20).optional(),
  address: z.string().trim().max(255).optional(),
})

type ProfileValues = z.infer<typeof profileSchema>

type ProfileEditDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultName: string
  defaultEmail: string
  defaultPhone?: string | null
  defaultAddress?: string | null
}

export function ProfileEditDialog({
  open,
  onOpenChange,
  defaultName,
  defaultEmail,
  defaultPhone,
  defaultAddress,
}: ProfileEditDialogProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: defaultName,
      email: defaultEmail,
      phone: defaultPhone ?? '',
      address: defaultAddress ?? '',
    },
  })

  const onSubmit = async (values: ProfileValues) => {
    setIsSaving(true)
    setSaveError('')
    setSaved(false)

    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/api/auth/user/profile`,
        values,
        { withCredentials: true },
      )
      console.log('Profile updated:', response.data)
      setSaved(true)
      setTimeout(() => {
        setSaved(false)
        onOpenChange(false)
        reset(values)
      }, 1200)
    } catch (error: any) {
      console.error('Profile update failed:', error)
      setSaveError(
        error?.response?.data?.message || 'Unable to update profile.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  if (!open) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <User size={20} strokeWidth={2} className="text-primary" />
            <DialogTitle>Edit Profile</DialogTitle>
          </div>
          <DialogDescription>
            Update your account information below.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Field>
            <FieldLabel htmlFor="profile-name">
              <div className="flex items-center gap-1">
                <User size={16} strokeWidth={2} className="text-muted-foreground" />
                Full name
              </div>
            </FieldLabel>
            <Input
              id="profile-name"
              {...register('name')}
              placeholder="John Doe"
              disabled={isSaving}
            />
            {errors.name && <FieldError errors={[errors.name]} />}
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-email">
              <div className="flex items-center gap-1">
                <Mail size={16} strokeWidth={2} className="text-muted-foreground" />
                Email address
              </div>
            </FieldLabel>
            <Input
              id="profile-email"
              type="email"
              {...register('email')}
              placeholder="john@example.com"
              disabled={isSaving}
            />
            {errors.email && <FieldError errors={[errors.email]} />}
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-phone">
              <div className="flex items-center gap-1">
                <Phone size={16} strokeWidth={2} className="text-muted-foreground" />
                Phone
              </div>
            </FieldLabel>
            <Input
              id="profile-phone"
              type="tel"
              {...register('phone')}
              placeholder="+1 234 567 8900"
              disabled={isSaving}
            />
            {errors.phone && <FieldError errors={[errors.phone]} />}
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-address">
              <div className="flex items-center gap-1">
                <MapPin size={16} strokeWidth={2} className="text-muted-foreground" />
                Address
              </div>
            </FieldLabel>
            <Input
              id="profile-address"
              {...register('address')}
              placeholder="123 Main St, City"
              disabled={isSaving}
            />
            {errors.address && <FieldError errors={[errors.address]} />}
          </Field>
          {saveError && (
            <p className="text-sm text-destructive">{saveError}</p>
          )}
          <FieldGroup className="justify-end">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => {
                onOpenChange(false)
                reset()
              }}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="lg"
              disabled={isSaving}
              className="bg-primary hover:bg-primary/90"
            >
              {isSaving ? 'Saving...' : saved ? 'Saved!' : 'Save changes'}
            </Button>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
