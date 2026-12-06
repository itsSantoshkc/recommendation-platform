import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import axios from 'axios'

import { authClient } from '#/lib/auth-client'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '#/components/ui/dialog'
import { Button } from '#/components/ui/button'
import { Trash2, AlertTriangle } from 'lucide-react'

type ProfileDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  userName: string
}

export function ProfileDeleteDialog({
  open,
  onOpenChange,
  userName,
}: ProfileDeleteDialogProps) {
  const navigate = useNavigate({ from: '/profile' })
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const handleDelete = async () => {
    setIsDeleting(true)
    setDeleteError('')

    try {
      const response = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/api/auth/user/profile`,
        { withCredentials: true },
      )
      console.log('Account deleted:', response.data)
      await authClient.signOut()
      navigate({ to: '/' })
    } catch (error: any) {
      console.error('Account deletion failed:', error)
      setDeleteError(
        error?.response?.data?.message || 'Unable to delete account.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  if (!open) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle size={20} strokeWidth={2} className="text-destructive" />
            <DialogTitle>Delete Account</DialogTitle>
          </div>
          <DialogDescription>
            Are you sure you want to delete your account,{" "}
            <span className="font-medium">{userName}</span>? This action cannot
            be undone and all your data will be permanently removed.
          </DialogDescription>
        </DialogHeader>
        {deleteError && (
          <p role="alert" className="text-sm text-destructive">
            {deleteError}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="lg"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 size={16} strokeWidth={2} className="mr-2" />
            {isDeleting ? 'Deleting...' : 'Accept'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
