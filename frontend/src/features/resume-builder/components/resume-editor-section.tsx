import { useRef } from 'react'
import type { ReactNode } from 'react'
import { FaArrowDown, FaArrowUp, FaGripVertical } from 'react-icons/fa6'

import { Button } from '#/components/ui/button'
import type { ResumeSectionId } from '../templates/content'

type ResumeEditorSectionProps = {
  children: ReactNode
  index: number
  itemCount: number
  onDragEnd: () => void
  onDragStart: (sectionId: ResumeSectionId) => void
  onDrop: (sourceId: string) => void
  onMoveDown: () => void
  onMoveUp: () => void
  sectionId: ResumeSectionId
  sectionRef: (element: HTMLElement | null) => void
  title: string
}

export function ResumeEditorSection({
  children,
  index,
  itemCount,
  onDragEnd,
  onDragStart,
  onDrop,
  onMoveDown,
  onMoveUp,
  sectionId,
  sectionRef,
  title,
}: ResumeEditorSectionProps) {
  const dragPreviewRef = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={(element) => {
        dragPreviewRef.current = element
        sectionRef(element)
      }}
      data-section-id={sectionId}
      className="flex items-start gap-1"
      onDragOver={(event) => {
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
      }}
      onDrop={(event) => {
        event.preventDefault()
        onDrop(event.dataTransfer.getData('text/plain'))
      }}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Drag ${title} section`}
        className="min-h-11 min-w-11 shrink-0 cursor-grab active:cursor-grabbing"
        draggable
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = 'move'
          event.dataTransfer.setData('text/plain', sectionId)
          const dragPreview = dragPreviewRef.current
          if (dragPreview) {
            const bounds = dragPreview.getBoundingClientRect()
            event.dataTransfer.setDragImage(
              dragPreview,
              event.clientX - bounds.left,
              event.clientY - bounds.top,
            )
          }
          onDragStart(sectionId)
        }}
        onDragEnd={onDragEnd}
      >
        <FaGripVertical aria-hidden="true" />
      </Button>
      <div className="min-w-0 flex-1">{children}</div>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Move ${title} section up`}
          className="min-h-11 min-w-11"
          disabled={index === 0}
          onClick={onMoveUp}
        >
          <FaArrowUp aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Move ${title} section down`}
          className="min-h-11 min-w-11"
          disabled={index === itemCount - 1}
          onClick={onMoveDown}
        >
          <FaArrowDown aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
