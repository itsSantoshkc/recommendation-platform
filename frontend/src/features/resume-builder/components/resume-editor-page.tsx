import { useEffect, useRef, useState } from 'react'
import { Link, useBlocker } from '@tanstack/react-router'
import { useForm, useWatch } from 'react-hook-form'

import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
import { UserNavbar } from '#/components/user-navbar'
import {
  deleteResumeDraft,
  loadResumeDraft,
  saveResumeDraft,
} from '../actions/local-storage'
import { createEmptyResume } from '../defaults'
import { ResumeData } from '../schema/resume-data'
import type { ResumeData as ResumeDataType } from '../schema/resume-data'
import { ResumeHtmlPreview } from './resume-html-preview'
import { ResumeEditorToolbar } from './resume-editor-toolbar'
import { ResumeEditorForm } from './resume-editor-form'

type SaveState = 'loading' | 'ready' | 'saving' | 'saved' | 'error'
type MobileEditorView = 'form' | 'preview'

type ResumeEditorPageProps = {
  resumeId: string
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred.'
}

export function ResumeEditorPage({ resumeId }: ResumeEditorPageProps) {
  const [loadedResumeId, setLoadedResumeId] = useState<string | null>(null)
  const [saveState, setSaveState] = useState<SaveState>('loading')
  const [saveError, setSaveError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [fallbackTitle, setFallbackTitle] = useState('Untitled resume')
  const [lastSavedAt, setLastSavedAt] = useState('')
  const [mobileView, setMobileView] = useState<MobileEditorView>('form')
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { control, register, reset, getValues, setValue, watch } =
    useForm<ResumeDataType>({ defaultValues: createEmptyResume() })
  const fullName = useWatch({ control, name: 'basics.fullName' })
  const isUnsaved =
    !loadError && (saveState === 'saving' || saveState === 'error')

  useBlocker({
    shouldBlockFn: () => {
      if (!isUnsaved) return false
      return !window.confirm(
        'Your resume has unsaved changes. Leave this page and discard them?',
      )
    },
    enableBeforeUnload: () => isUnsaved,
  })

  useEffect(() => {
    setLoadedResumeId(null)
    setSaveState('loading')
    setLoadError('')
    setSaveError('')
    setLastSavedAt('')

    try {
      const saved = loadResumeDraft(resumeId)
      if (saved) {
        reset(saved.data)
        setFallbackTitle(saved.title)
        setLastSavedAt(saved.updatedAt)
      } else {
        const emptyResume = createEmptyResume()
        reset(emptyResume)
        setFallbackTitle('Untitled resume')
      }
      setLoadedResumeId(resumeId)
      setSaveState(saved ? 'saved' : 'ready')
    } catch (error) {
      setLoadError(getErrorMessage(error))
      setSaveState('error')
    }

    return () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current)
      }
    }
  }, [resumeId, reset])

  useEffect(() => {
    if (loadedResumeId !== resumeId) return

    const subscription = watch((values) => {
      const parsed = ResumeData.safeParse(values)
      if (!parsed.success) {
        setSaveError('The current form data could not be saved.')
        setSaveState('error')
        return
      }

      if (saveTimer.current) {
        clearTimeout(saveTimer.current)
      }
      setSaveError('')
      setSaveState('saving')
      saveTimer.current = setTimeout(() => {
        try {
          const draft = saveResumeDraft(resumeId, parsed.data, fallbackTitle)
          setFallbackTitle(draft.title)
          setLastSavedAt(draft.updatedAt)
          setSaveState('saved')
        } catch (error) {
          setSaveError(getErrorMessage(error))
          setSaveState('error')
        }
      }, 800)
    })

    return () => {
      subscription.unsubscribe()
      if (saveTimer.current) {
        clearTimeout(saveTimer.current)
      }
    }
  }, [fallbackTitle, loadedResumeId, resumeId, watch])

  function startBlankResume() {
    try {
      deleteResumeDraft(resumeId)
      const emptyResume = createEmptyResume()
      reset(emptyResume)
      setFallbackTitle('Untitled resume')
      setLoadError('')
      setSaveError('')
      setSaveState('ready')
      setLoadedResumeId(resumeId)
    } catch (error) {
      setLoadError(getErrorMessage(error))
    }
  }

  function retrySave() {
    const parsed = ResumeData.safeParse(getValues())
    if (!parsed.success) {
      setSaveError('The current form data could not be saved.')
      setSaveState('error')
      return
    }

    try {
      const draft = saveResumeDraft(resumeId, parsed.data, fallbackTitle)
      setFallbackTitle(draft.title)
      setLastSavedAt(draft.updatedAt)
      setSaveError('')
      setSaveState('saved')
    } catch (error) {
      setSaveError(getErrorMessage(error))
      setSaveState('error')
    }
  }

  if (saveState === 'loading') {
    return (
      <div className="min-h-svh bg-muted/30">
        <UserNavbar />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Skeleton className="mb-6 h-10 w-64" />
          <Skeleton className="h-[32rem] w-full" />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-muted/30 lg:grid lg:h-dvh lg:grid-rows-[auto_minmax(0,1fr)] lg:overflow-hidden">
      <UserNavbar />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:flex lg:min-h-0 lg:w-full lg:max-w-none lg:flex-col lg:overflow-hidden lg:px-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 lg:shrink-0">
          <div>
            <Link
              to="/"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Back to jobs
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">
              {fullName.trim() || fallbackTitle}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <p
              role="status"
              aria-live="polite"
              className={`text-sm ${
                saveState === 'error'
                  ? 'text-destructive'
                  : 'text-muted-foreground'
              }`}
            >
              {saveState === 'ready' && 'Ready to edit'}
              {saveState === 'saving' && 'Saving...'}
              {saveState === 'saved' &&
                `Saved locally${lastSavedAt ? ` at ${new Date(lastSavedAt).toLocaleTimeString()}` : ''}`}
              {saveState === 'error' && 'Save failed'}
            </p>
            {saveState === 'error' && !loadError && (
              <Button type="button" variant="outline" onClick={retrySave}>
                Retry save
              </Button>
            )}
            <ResumeEditorToolbar control={control} register={register} />
          </div>
        </header>

        {saveError && !loadError && (
          <p role="alert" className="mb-4 text-sm text-destructive">
            {saveError}
          </p>
        )}

        {loadError ? (
          <Card className="mx-auto max-w-xl">
            <CardHeader>
              <CardTitle>Could not load this resume</CardTitle>
              <CardDescription>{loadError}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button type="button" onClick={startBlankResume}>
                Start with a blank resume
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div
              role="group"
              aria-label="Editor view"
              className="mb-4 grid grid-cols-2 gap-2 lg:hidden"
            >
              <Button
                id="resume-tab-form"
                type="button"
                aria-pressed={mobileView === 'form'}
                variant={mobileView === 'form' ? 'default' : 'outline'}
                className="min-h-11"
                onClick={() => setMobileView('form')}
              >
                Form
              </Button>
              <Button
                id="resume-tab-preview"
                type="button"
                aria-pressed={mobileView === 'preview'}
                variant={mobileView === 'preview' ? 'default' : 'outline'}
                className="min-h-11"
                onClick={() => setMobileView('preview')}
              >
                Preview
              </Button>
            </div>
            <div className="grid items-start gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-2 lg:items-stretch">
              <section
                id="resume-panel-form"
                aria-label="Resume details"
                className={
                  mobileView === 'form'
                    ? 'block lg:min-h-0'
                    : 'hidden lg:min-h-0 lg:block'
                }
              >
                <Card className="lg:flex lg:h-full lg:flex-col">
                  <CardHeader className="lg:shrink-0">
                    <CardTitle>Resume details</CardTitle>
                    <CardDescription>
                      Your changes are saved in this browser automatically.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
                    <ResumeEditorForm
                      control={control}
                      register={register}
                      setValue={setValue}
                    />
                  </CardContent>
                </Card>
              </section>
              <section
                id="resume-panel-preview"
                aria-label="Resume preview"
                className={
                  mobileView === 'preview'
                    ? 'block lg:min-h-0'
                    : 'hidden lg:min-h-0 lg:block'
                }
              >
                <Card className="min-h-96 lg:flex lg:h-full lg:min-h-0 lg:flex-col">
                  <CardHeader className="lg:shrink-0">
                    <CardTitle>Preview</CardTitle>
                    <CardDescription>
                      A live HTML preview updates as you edit. Export a PDF
                      whenever you are ready.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="lg:min-h-0 lg:flex-1 lg:overflow-hidden">
                    <ResumeHtmlPreview
                      control={control}
                      resumeId={resumeId}
                      canViewPdf={saveState === 'saved'}
                    />
                  </CardContent>
                </Card>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
