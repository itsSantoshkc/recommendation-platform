import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { authClient } from '#/lib/auth-client'

import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { UserNavbar } from '#/components/user-navbar'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  Hash,
  CheckCircle2,
  Edit,
  Trash2,
  ArrowLeft,
} from 'lucide-react'
import { ProfileEditDialog } from './ProfileEditDialog'
import { ProfileDeleteDialog } from './ProfileDeleteDialog'

export function ProfilePage() {
  const { data: session } = authClient.useSession()
  const user = session?.user
  const navigate = useNavigate({ from: '/profile' })
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  if (!user) {
    navigate({ to: '/login' })
    return null
  }

  return (
    <div className="min-h-svh bg-background">
      <UserNavbar />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={16} strokeWidth={2} />
            Back to Home
          </Link>
        </div>

        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-8 sm:p-10">
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:text-left">
              <div className="flex-shrink-0 h-24 w-24 rounded-2xl bg-primary/10 flex items-center justify-center overflow-hidden border border-primary/20">
                <User
                  size={32}
                  strokeWidth={2}
                  className="text-primary"
                  aria-hidden="true"
                />
              </div>
              <div className="flex-1 space-y-1">
                <h1 className="text-2xl font-bold text-foreground tracking-tight">
                  {user.name}
                </h1>
                {user.email && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                    <Mail size={14} strokeWidth={2} className="shrink-0" />
                    {user.email}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => setEditOpen(true)}
                >
                  <Edit size={18} strokeWidth={2} className="mr-2" />
                  Edit Profile
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="lg"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 size={18} strokeWidth={2} className="mr-2" />
                  Delete Account
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Personal Information</CardTitle>
            <CardDescription>
              Your contact and personal details.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {user.email ? (
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center text-muted-foreground border border-muted">
                    <Mail size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Email Address
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
              ) : null}
              {user.phone ? (
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center text-muted-foreground border border-muted">
                    <Phone size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Phone
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {user.phone}
                    </p>
                  </div>
                </div>
              ) : null}
              {user.address ? (
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center text-muted-foreground border border-muted">
                    <MapPin size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Address
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {user.address}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>

        {/* Account Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Account Information</CardTitle>
            <CardDescription>
              Account status and type.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center text-muted-foreground border border-muted">
                <Building2 size={20} strokeWidth={2} />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Account Type</p>
                <p className="text-sm text-muted-foreground capitalize">
                  {user.accountType}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center text-muted-foreground border border-muted">
                <Hash size={20} strokeWidth={2} />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Account ID</p>
                <p className="text-xs font-mono text-muted-foreground truncate">
                  {user.id}
                </p>
              </div>
            </div>
            {user.emailVerified && (
              <div className="flex items-center gap-2">
                <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-green-50 flex items-center justify-center text-green-600 border border-green-100">
                  <CheckCircle2 size={20} strokeWidth={2} />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Email Verified
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Your email address has been verified.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <ProfileEditDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          defaultName={user.name}
          defaultEmail={user.email}
          defaultPhone={user.phone}
          defaultAddress={user.address}
        />
        <ProfileDeleteDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          userName={user.name}
        />
      </main>
    </div>
  )
}
