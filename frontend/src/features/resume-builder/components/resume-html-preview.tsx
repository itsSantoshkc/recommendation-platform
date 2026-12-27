import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useWatch } from 'react-hook-form'
import type { CSSProperties } from 'react'
import type { Control } from 'react-hook-form'
import {
  FaDownload,
  FaEye,
  FaFloppyDisk,
  FaMagnifyingGlassMinus,
  FaMagnifyingGlassPlus,
} from 'react-icons/fa6'

import { Button, buttonVariants } from '#/components/ui/button'
import { cn } from 'cn'
import { createEmptyResume } from '../defaults'
import { apiClient } from '#/api/client'
import { authClient } from '#/lib/auth-client'
import { getAccessToken } from '#/lib/auth-token'
import { isResumeFontFamily } from '../font-families'
import { getResumePdfFilename } from '../pdf-utils'
import { ResumeData } from '../schema/resume-data'
import type { ResumeData as ResumeDataType } from '../schema/resume-data'
import {
  getContactDetails,
  getOrderedVisibleSections,
  getResumeSectionContent,
} from '../templates/content'
import type { ResumeSectionId, ResumeSectionItem } from '../templates/content'
import './resume-preview.css'
import { MdZoomIn, MdZoomOut } from 'react-icons/md'
import { BiZoomIn, BiZoomOut } from 'react-icons/bi'
import { toast } from '#/components/ui/use-toast'

type ResumeHtmlPreviewProps = {
  control: Control<ResumeDataType>
  resumeId: string
  canViewPdf: boolean
}

type TemplateVariant = 'classic' | 'modern' | 'compact'

const MIN_ZOOM = 0.05
const MAX_ZOOM = 1000
const ZOOM_FACTOR = 1.25

function isTemplateVariant(value: string): value is TemplateVariant {
  return value === 'classic' || value === 'modern' || value === 'compact'
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'PDF generation failed.'
}

function ResumeSectionPreview({
  data,
  sectionId,
  variant,
}: {
  data: ResumeDataType
  sectionId: ResumeSectionId
  variant: TemplateVariant
}) {
  const content = getResumeSectionContent(data, sectionId)
  if (!content) return null

  const compact = variant === 'compact'
  const classic = variant === 'classic'
  const headingStyle: CSSProperties = {
    margin: 0,
    marginBottom: compact ? 4 : 6,
    paddingBottom: compact ? 2 : 3,
    borderBottom: `${compact ? 1 : variant === 'modern' ? 2 : 1}px solid ${classic ? '#9ca3af' : data.settings.accentColor}`,
    color: classic ? '#1f2937' : data.settings.accentColor,
    fontSize: `${data.settings.fontSize + (compact ? 1 : 2)}pt`,
    fontWeight: 700,
    letterSpacing: classic ? '0.6pt' : compact ? 0 : '0.5pt',
    textTransform: 'uppercase',
  }
  const itemStyle: CSSProperties = {
    marginBottom: compact ? 6 : variant === 'modern' ? 8 : 7,
  }
  const metadataStyle: CSSProperties = {
    color: '#4b5563',
    fontSize: `${Math.max(data.settings.fontSize - 1, 8)}pt`,
  }

  function renderItem(item: ResumeSectionItem) {
    return (
      <article key={item.id} style={itemStyle}>
        {(item.title || item.details.length > 0) && (
          <div style={{ marginBottom: 2 }}>
            {item.title && <div style={{ fontWeight: 700 }}>{item.title}</div>}
            {item.details.length > 0 && (
              <div style={metadataStyle}>{item.details.join(' | ')}</div>
            )}
          </div>
        )}
        {item.text && <p className="my-1">{item.text}</p>}
        {item.bullets.length > 0 && (
          <ul className="my-1 list-disc pl-3">
            {item.bullets.map((bullet, index) => (
              <li key={`${item.id}-${index}`}>{bullet}</li>
            ))}
          </ul>
        )}
      </article>
    )
  }

  return (
    <section
      style={{ marginBottom: compact ? 10 : variant === 'modern' ? 13 : 12 }}
    >
      <h2 style={headingStyle}>{content.title}</h2>
      {content.text && <p className="mt-1">{content.text}</p>}
      {content.items.map(renderItem)}
    </section>
  )
}

function hasResumeContent(data: ResumeDataType) {
  return Boolean(
    data.basics.fullName.trim() ||
    data.basics.headline.trim() ||
    getContactDetails(data).length > 0 ||
    getOrderedVisibleSections(data).some((sectionId) =>
      getResumeSectionContent(data, sectionId),
    ),
  )
}

export function ResumeHtmlPreview({
  control,
  resumeId,
  canViewPdf,
}: ResumeHtmlPreviewProps) {
  const { data: session } = authClient.useSession()
  const user = session?.user
  const navigate = useNavigate({ from: '/resume/new' })
  const isNew = resumeId === 'new'
  const [realResumeId, setRealResumeId] = useState<string | null>(null)
  const watchedData = useWatch({ control })
  const [data, setData] = useState(createEmptyResume)
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const [isDesktop, setIsDesktop] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [previewFrame, setPreviewFrame] = useState({
    scale: 1,
    width: 0,
    height: 0,
  })
  const previewViewportRef = useRef<HTMLDivElement>(null)
  const previewArticleRef = useRef<HTMLElement>(null)
  const measurePreviewRef = useRef<() => void>(() => {})

  useEffect(() => {
    const parsedData = ResumeData.safeParse(watchedData)
    if (parsedData.success) {
      setData(parsedData.data)
    }
  }, [watchedData])

  useLayoutEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)')
    const updateDesktopMode = () => setIsDesktop(desktopQuery.matches)
    updateDesktopMode()
    desktopQuery.addEventListener('change', updateDesktopMode)

    return () => {
      desktopQuery.removeEventListener('change', updateDesktopMode)
    }
  }, [])

  const variant = data.settings.templateId
  const hasContent = hasResumeContent(data)
  const previewScale = previewFrame.scale * zoomLevel
  const previewWidth = previewFrame.width * zoomLevel
  const previewHeight = previewFrame.height * zoomLevel

  useLayoutEffect(() => {
    const viewport = previewViewportRef.current
    const article = previewArticleRef.current
    if (!isDesktop || !hasContent || !viewport || !article) {
      measurePreviewRef.current = () => {}
      return
    }

    const measure = () => {
      const styles = window.getComputedStyle(viewport)
      const paddingX =
        Number.parseFloat(styles.paddingLeft) +
        Number.parseFloat(styles.paddingRight)
      const paddingY =
        Number.parseFloat(styles.paddingTop) +
        Number.parseFloat(styles.paddingBottom)
      const availableWidth = viewport.clientWidth - paddingX
      const availableHeight = viewport.clientHeight - paddingY
      const pageWidth = article.offsetWidth
      const pageHeight = article.scrollHeight
      if (
        availableWidth <= 0 ||
        availableHeight <= 0 ||
        pageWidth <= 0 ||
        pageHeight <= 0
      ) {
        return
      }

      const scale = Math.min(
        1,
        availableWidth / pageWidth,
        availableHeight / pageHeight,
      )
      const nextFrame = {
        scale,
        width: pageWidth * scale,
        height: pageHeight * scale,
      }
      setPreviewFrame((currentFrame) =>
        Math.abs(currentFrame.scale - nextFrame.scale) < 0.001 &&
        Math.abs(currentFrame.width - nextFrame.width) < 0.5 &&
        Math.abs(currentFrame.height - nextFrame.height) < 0.5
          ? currentFrame
          : nextFrame,
      )
    }

    measurePreviewRef.current = measure
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(article)
    measure()

    return () => {
      observer.disconnect()
      measurePreviewRef.current = () => {}
    }
  }, [hasContent, isDesktop])

  useLayoutEffect(() => {
    measurePreviewRef.current()
  }, [data])

  function changeZoom(direction: -1 | 1) {
    setZoomLevel((currentZoom) => {
      const factor = direction > 0 ? ZOOM_FACTOR : 1 / ZOOM_FACTOR
      return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, currentZoom * factor))
    })
  }

  async function downloadPdf() {
    setIsDownloading(true)
    setDownloadError('')

    try {
      const { createResumePdfBlob } =
        await import('../actions/create-resume-pdf')
      const blob = await createResumePdfBlob(data)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = getResumePdfFilename(data.basics.fullName)
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      setDownloadError(getErrorMessage(error))
    } finally {
      setIsDownloading(false)
    }
  }

  async function saveResume() {
    const title = data.basics.fullName || 'Untitled resume'
    const payload = { id: resumeId, title, data }

    console.log('Saving resume to server:', payload)

    try {
      const token = getAccessToken()
      const headers = token ? { Authorization: `Bearer ${token}` } : {}
      const targetId = realResumeId ?? resumeId

      if (isNew && !realResumeId) {
        if (!user) throw new Error('Not authenticated')

        const response = await apiClient.post<{ success: boolean; resume: { id: string } }>(
          '/resumes',
          { userId: user.id, title, data },
          { headers },
        )

        if (response.data.success) {
          setRealResumeId(response.data.resume.id)
          navigate({ to: `/resume/${response.data.resume.id}/edit` })
          toast({
            title: 'Created',
            description: 'Your new resume has been created.',
          })
        }
        return
      }

      await apiClient.put(`/resumes/${targetId}`, payload, { headers })
      console.log('Resume saved successfully:', payload)
      toast({
        title: 'Saved',
        description: 'Your resume has been saved.',
      })
    } catch (error) {
      console.error('Failed to save resume:', error)
      setDownloadError(getErrorMessage(error))
      toast({
        title: 'Save failed',
        description: getErrorMessage(error),
      })
    }
  }

  if (!isTemplateVariant(variant)) {
    return (
      <p role="alert" className="text-sm text-destructive">
        The selected resume template is not available. Choose a different
        template to continue.
      </p>
    )
  }

  if (!isResumeFontFamily(data.settings.fontFamily)) {
    return (
      <p role="alert" className="text-sm text-destructive">
        The selected resume font is not available. Choose a different font to
        continue.
      </p>
    )
  }

  const compact = variant === 'compact'
  const modern = variant === 'modern'
  const orderedSections = getOrderedVisibleSections(data)
  const hasSidebarSkills = compact && orderedSections.includes('skills')
  const fontFamily =
    data.settings.fontFamily === 'Open Sans'
      ? '"Resume Open Sans", Arial, sans-serif'
      : '"Resume Liberation Serif", Georgia, serif'
  const pageWidth = data.settings.pageSize === 'A4' ? '210mm' : '8.5in'
  const pageHeight = data.settings.pageSize === 'A4' ? '297mm' : '11in'
  const paperStyle: CSSProperties = {
    position: isDesktop ? 'absolute' : 'relative',
    top: isDesktop ? 0 : undefined,
    left: isDesktop ? 0 : undefined,
    boxSizing: 'border-box',
    width: isDesktop ? pageWidth : '100%',
    maxWidth: isDesktop ? 'none' : pageWidth,
    minHeight: pageHeight,
    padding: `${data.settings.margins.top}pt ${data.settings.margins.right}pt ${data.settings.margins.bottom}pt ${data.settings.margins.left}pt`,
    backgroundColor: '#ffffff',
    color: '#1f2937',
    fontFamily,
    fontSize: `${data.settings.fontSize}pt`,
    lineHeight: compact ? 1.25 : 1.35,
    overflowWrap: 'anywhere',
    transform: isDesktop ? `scale(${previewScale})` : undefined,
    transformOrigin: isDesktop ? 'top left' : undefined,
  }
  const headerStyle: CSSProperties = {
    marginBottom: compact ? 13 : 18,
    ...(modern
      ? {
          padding: 18,
          borderRadius: 4,
          backgroundColor: data.settings.accentColor,
          color: '#ffffff',
        }
      : compact
        ? {}
        : { textAlign: 'center' }),
  }
  const nameStyle: CSSProperties = {
    margin: 0,
    color: modern ? '#ffffff' : compact ? data.settings.accentColor : '#1f2937',
    fontSize: `${data.settings.fontSize + (compact ? 8 : 10)}pt`,
    fontWeight: 700,
    lineHeight: 1.1,
  }
  const contactStyle: CSSProperties = {
    marginTop: modern ? 7 : compact ? 5 : 6,
    color: modern ? '#f3f4f6' : '#4b5563',
    fontSize: `${Math.max(data.settings.fontSize - 1, 8)}pt`,
  }
  const mainSections = orderedSections.filter(
    (sectionId) => !hasSidebarSkills || sectionId !== 'skills',
  )

  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap  items-center gap-2">
          {canViewPdf ? (
            <Link
              to="/r/$slug"
              params={{ slug: resumeId }}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'min-h-11',
              )}
            >
              <FaEye aria-hidden="true" data-icon="inline-start" />
              View PDF
            </Link>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="min-h-11"
              disabled
            >
              <FaEye aria-hidden="true" data-icon="inline-start" />
              View PDF
            </Button>
          )}
          <Button
            type="button"
            size="lg"
            className="min-h-11"
            disabled={!hasContent || isDownloading}
            onClick={saveResume}
          >
            <FaFloppyDisk aria-hidden="true" data-icon="inline-start" />
            {isDownloading ? 'Saving...' : 'Save'}
          </Button>
          <Button
            type="button"
            size="lg"
            className="min-h-11"
            disabled={!hasContent || isDownloading}
            onClick={downloadPdf}
          >
            <FaDownload aria-hidden="true" data-icon="inline-start" />
            {isDownloading ? 'Preparing PDF...' : 'Download PDF'}
          </Button>
        </div>
      </div>
      {downloadError && (
        <p role="alert" className="text-sm text-destructive">
          {downloadError}
        </p>
      )}
        <div
          ref={previewViewportRef}
          className="relative flex min-h-96 justify-center overflow-visible rounded-lg border bg-muted/30 p-3 sm:p-5 lg:min-h-0 lg:flex-1 lg:justify-start lg:overflow-auto"
        >
          <div
            role="group"
            aria-label="Preview zoom controls"
            className="absolute top-2 left-2 z-10 flex items-center gap-1 bg-white/90 backdrop-blur-sm rounded-lg border border-gray-200 shadow-sm px-1"
          >
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="min-h-8 min-w-8 p-0"
              aria-label="Zoom out"
              onClick={() => changeZoom(-1)}
            >
              <BiZoomOut aria-hidden="true" />
            </Button>
            <span
              aria-live="polite"
              className="min-w-10 text-center text-xs tabular-nums text-muted-foreground"
            >
              {Math.round(previewScale * 100)}%
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="min-h-8 min-w-8 p-0"
              aria-label="Zoom in"
              onClick={() => changeZoom(1)}
            >
              <BiZoomIn aria-hidden="true" />
            </Button>
          </div>
          {hasContent ? (
          <div
            className={
              isDesktop ? 'relative mx-auto shrink-0' : 'mx-auto w-full'
            }
            style={
              isDesktop
                ? { width: previewWidth, height: previewHeight }
                : undefined
            }
          >
            <article
              ref={previewArticleRef}
              aria-label="Live resume preview"
              className="shadow-md"
              style={paperStyle}
            >
              <header style={headerStyle}>
                {data.basics.fullName.trim() && (
                  <h1 style={nameStyle}>{data.basics.fullName}</h1>
                )}
                {data.basics.headline.trim() && (
                  <p style={{ marginTop: compact ? 3 : 4 }}>
                    {data.basics.headline}
                  </p>
                )}
                {getContactDetails(data).length > 0 && (
                  <p style={contactStyle}>
                    {getContactDetails(data).join(' | ')}
                  </p>
                )}
              </header>
              {compact ? (
                <div
                  className="grid items-start gap-[14px]"
                  style={{
                    gridTemplateColumns: hasSidebarSkills
                      ? 'minmax(0, 1fr) 31%'
                      : 'minmax(0, 1fr)',
                  }}
                >
                  <div>
                    {mainSections.map((sectionId) => (
                      <ResumeSectionPreview
                        key={sectionId}
                        data={data}
                        sectionId={sectionId}
                        variant={variant}
                      />
                    ))}
                  </div>
                  {hasSidebarSkills && (
                    <aside className="rounded-sm bg-gray-100 p-[9px]">
                      <ResumeSectionPreview
                        data={data}
                        sectionId="skills"
                        variant={variant}
                      />
                    </aside>
                  )}
                </div>
              ) : (
                orderedSections.map((sectionId) => (
                  <ResumeSectionPreview
                    key={sectionId}
                    data={data}
                    sectionId={sectionId}
                    variant={variant}
                  />
                ))
              )}
            </article>
          </div>
        ) : (
          <div className="flex min-h-72 items-center justify-center p-6 text-center">
            <p className="max-w-sm text-sm text-muted-foreground">
              Add your details on the left to see your resume preview.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
