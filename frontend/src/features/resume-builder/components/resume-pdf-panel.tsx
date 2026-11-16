import { BlobProvider } from '@react-pdf/renderer'
import { FaDownload } from 'react-icons/fa6'

import { Button, buttonVariants } from '#/components/ui/button'
import { cn } from 'cn'
import { isResumeFontFamily } from '../font-families'
import '../pdf-fonts'
import type { ResumeData } from '../schema/resume-data'
import { getResumeTemplate } from '../templates/registry'

type ResumePdfPanelProps = {
  data: ResumeData
  fileName: string
}

function hasResumeContent(data: ResumeData) {
  return [
    data.basics.fullName,
    data.basics.headline,
    data.basics.email,
    data.basics.phone,
    data.basics.location,
    data.basics.website,
    data.basics.summary,
    ...data.basics.links.flatMap((link) => [link.label, link.url]),
    ...data.experience.flatMap((entry) => [
      entry.company,
      entry.role,
      entry.location,
      entry.startDate,
      entry.endDate,
      ...entry.bullets,
    ]),
    ...data.education.flatMap((entry) => [
      entry.school,
      entry.degree,
      entry.field,
      entry.startDate,
      entry.endDate,
      entry.grade,
      ...entry.bullets,
    ]),
    ...data.projects.flatMap((entry) => [
      entry.name,
      entry.url,
      entry.description,
      ...entry.techStack,
      ...entry.bullets,
    ]),
    ...data.skills.flatMap((group) => [group.groupName, ...group.items]),
    ...data.certifications.flatMap((entry) => [
      entry.name,
      entry.issuer,
      entry.date,
      entry.url,
    ]),
  ].some((value) => value.trim())
}

export function ResumePdfPanel({ data, fileName }: ResumePdfPanelProps) {
  const Template = getResumeTemplate(data.settings.templateId)
  if (!Template) {
    return (
      <p role="alert" className="text-sm text-destructive">
        The selected PDF template is not available. Choose a different template
        to continue.
      </p>
    )
  }

  if (!isResumeFontFamily(data.settings.fontFamily)) {
    return (
      <p role="alert" className="text-sm text-destructive">
        The selected PDF font is not available. Choose a different font to
        continue.
      </p>
    )
  }

  if (!hasResumeContent(data)) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-lg border border-dashed bg-muted/30 p-6 text-center">
        <p className="max-w-sm text-sm text-muted-foreground">
          Add your details on the left to see and download your resume.
        </p>
      </div>
    )
  }

  const document = <Template data={data} settings={data.settings} />

  return (
    <BlobProvider document={document}>
      {({ url, loading, error }) => (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Preview updates as you edit.
            </p>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                PDF generation failed: {error.message}
              </p>
            ) : loading || !url ? (
              <Button type="button" size="lg" className="min-h-11" disabled>
                Preparing PDF...
              </Button>
            ) : (
              <a
                href={url}
                download={fileName}
                className={cn(buttonVariants({ size: 'lg' }), 'min-h-11')}
              >
                <FaDownload aria-hidden="true" data-icon="inline-start" />
                Download PDF
              </a>
            )}
          </div>
          <div className="min-h-96 overflow-hidden rounded-lg border bg-muted/30">
            {error ? (
              <p role="alert" className="p-6 text-sm text-destructive">
                Could not render the PDF preview: {error.message}
              </p>
            ) : loading || !url ? (
              <div
                className="flex min-h-96 items-center justify-center p-6 text-sm text-muted-foreground"
                role="status"
                aria-live="polite"
              >
                Generating preview...
              </div>
            ) : (
              <iframe
                src={url}
                title="Resume PDF preview"
                className="h-[min(75vh,900px)] min-h-96 w-full bg-white"
              />
            )}
          </div>
        </div>
      )}
    </BlobProvider>
  )
}
