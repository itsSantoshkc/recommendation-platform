import { useState } from 'react'
import { FaFilePdf } from 'react-icons/fa6'

import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'

export type SavedResume = {
  id: string
  name: string
  updatedAt: string
}

type AIRecommendationDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  savedResumes?: SavedResume[]
}

export function AIRecommendationDialog({
  open,
  onOpenChange,
  savedResumes = [],
}: AIRecommendationDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedResumeId, setSelectedResumeId] = useState('')
  const [notice, setNotice] = useState('')
  const hasSelection = Boolean(selectedFile || selectedResumeId)

  function handleFileChange(file: File | undefined) {
    setNotice('')
    if (!file) {
      setSelectedFile(null)
      return
    }

    if (!file.name.toLocaleLowerCase().endsWith('.pdf')) {
      setSelectedFile(null)
      setNotice('Choose a PDF file to continue.')
      return
    }

    setSelectedFile(file)
    setSelectedResumeId('')
  }

  function handleRecommendations() {
    setNotice(
      'AI recommendations are not connected in this demo. Your resume has not been uploaded.',
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen)
        if (!nextOpen) setNotice('')
      }}
    >
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-xl">Get job recommendations</DialogTitle>
          <DialogDescription>
            Choose a PDF resume or select one you have already created.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="upload" className="gap-4">
          <TabsList className="h-11 w-full">
            <TabsTrigger value="upload" className="h-10">
              Upload resume
            </TabsTrigger>
            <TabsTrigger value="saved" className="h-10">
              My resumes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="flex flex-col gap-3">
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-muted/30 px-5 py-8 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <FaFilePdf aria-hidden="true" className="size-5" />
              </span>
              <div className="flex flex-col gap-1">
                <p className="font-medium">Upload your resume</p>
                <p className="text-sm text-muted-foreground">
                  PDF files only. Your file stays in this browser demo.
                </p>
              </div>
              <Label
                htmlFor="resume-pdf"
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted"
              >
                Choose PDF
              </Label>
              <Input
                id="resume-pdf"
                type="file"
                accept=".pdf,application/pdf"
                className="sr-only"
                onChange={(event) =>
                  handleFileChange(event.currentTarget.files?.[0])
                }
              />
              {selectedFile && (
                <p className="max-w-full truncate text-sm text-muted-foreground">
                  Selected: {selectedFile.name}
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="saved" className="flex flex-col gap-3">
            {savedResumes.length ? (
              <div className="flex flex-col gap-2">
                {savedResumes.map((resume) => (
                  <label
                    key={resume.id}
                    className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 hover:bg-muted/50"
                  >
                    <input
                      type="radio"
                      name="saved-resume"
                      value={resume.id}
                      checked={selectedResumeId === resume.id}
                      onChange={() => {
                        setSelectedResumeId(resume.id)
                        setSelectedFile(null)
                        setNotice('')
                      }}
                    />
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="truncate font-medium">
                        {resume.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Updated {resume.updatedAt}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-5 py-8 text-center">
                <p className="font-medium">No saved resumes yet</p>
                <p className="text-sm text-muted-foreground">
                  Resumes you create will be available here.
                </p>
                <Button
                  render={<a href="/resume-builder" />}
                  nativeButton={false}
                  variant="outline"
                  className="min-h-11"
                >
                  Open Resume Builder
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {notice && (
          <p role="status" className="text-sm text-muted-foreground">
            {notice}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            className="min-h-11"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            className="min-h-11"
            disabled={!hasSelection}
            onClick={handleRecommendations}
          >
            Get recommendations
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
