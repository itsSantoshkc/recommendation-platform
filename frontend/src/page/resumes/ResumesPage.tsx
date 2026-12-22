import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { authClient } from '#/lib/auth-client'
import { getAccessToken } from '#/lib/auth-token'

import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { UserNavbar } from '#/components/user-navbar'
import { formatJobDate } from '#/lib/jobs'
import { ResumeApi } from '#/api/ResumeApi'
import { FileText, Clock } from 'lucide-react'

type ResumeItem = {
  id: string
  userId: string
  title: string
  data: unknown
  createdAt: string
  updatedAt: string
}

type ListResumesResponse = {
  success: boolean
  items: ResumeItem[]
  count: number
}

export function ResumesPage() {
  const { data: session } = authClient.useSession()
  const user = session?.user
  const navigate = useNavigate({ from: '/resumes' })
  const [resumes, setResumes] = useState<ResumeItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  if (!user) {
    navigate({ to: '/login' })
    return null
  }

  const fetchResumes = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const token = getAccessToken()
      const response = await ResumeApi.request<ListResumesResponse>({
        method: 'GET',
        url: '',
        params: { userId: user.id },
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      setResumes(response.data.items)
    } catch {
      setError('Unable to load your resumes. Please try again later.')
    } finally {
      setIsLoading(false)
    }
  }, [user.id])

  useEffect(() => {
    fetchResumes()
  }, [fetchResumes])

  return (
    <div className="min-h-svh bg-background">
      <UserNavbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">
              Your Resumes
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage and edit your created resumes.
            </p>
          </div>
          <Link
            to="/resume/$id/edit"
            params={{ id: crypto.randomUUID() }}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/80"
          >
            <FileText size={16} strokeWidth={2} />
            New Resume
          </Link>
        </div>

        {error && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-sm text-destructive">
                <FileText size={16} strokeWidth={2} />
                {error}
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <FileText
              size={32}
              strokeWidth={2}
              className="text-muted-foreground mb-2"
            />
            <p className="text-sm text-muted-foreground">
              Loading your resumes…
            </p>
          </div>
        ) : resumes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <FileText
              size={48}
              strokeWidth={2}
              className="text-muted-foreground mb-3"
            />
            <h2 className="text-lg font-medium text-foreground">
              No resumes yet
            </h2>
            <p className="text-sm text-muted-foreground max-w-xs">
              You haven't created any resumes yet. Create one to get started.
            </p>
            <Link
              to="/resume/$id/edit"
              params={{ id: crypto.randomUUID() }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/80"
            >
              <FileText size={16} strokeWidth={2} />
              Create Resume
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <CardHeader>
              <CardTitle className="text-lg">Resumes</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-muted/20">
                {resumes.map((resume) => (
                  <Card key={resume.id} className="p-4">
                    <CardContent className="p-0 pt-4 pb-3">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <FileText
                            size={20}
                            strokeWidth={2}
                            className="text-muted-foreground shrink-0"
                          />
                          <div>
                            <p className="text-sm font-medium text-foreground truncate">
                              {resume.title || 'Untitled resume'}
                            </p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <Clock size={12} strokeWidth={2} />
                              {formatJobDate(resume.updatedAt)}
                            </p>
                          </div>
                        </div>
                        <Link
                          to="/resume/$id/edit"
                          params={{ id: resume.id }}
                          className="inline-flex items-center gap-1.5 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium text-primary shadow-sm hover:bg-primary/50"
                        >
                          Edit
                          <FileText size={14} strokeWidth={2} />
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </div>
        )}
      </main>
    </div>
  )
}
