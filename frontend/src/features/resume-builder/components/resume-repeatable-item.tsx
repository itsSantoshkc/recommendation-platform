import type { ReactNode } from 'react'
import {
  FaArrowDown,
  FaArrowUp,
  FaGripVertical,
  FaXmark,
} from 'react-icons/fa6'

import { Button } from '#/components/ui/button'

type ResumeRepeatableItemProps = {
  children: ReactNode
  itemId: string
  itemRef: (element: HTMLElement | null) => void
  index: number
  itemCount: number
  onDragStart: (itemId: string) => void
  onDragEnd: () => void
  onDrop: (sourceId: string) => void
  onMoveDown: () => void
  onMoveUp: () => void
  onRemove: () => void
  title: string
}

export function ResumeRepeatableItem({
  children,
  itemId,
  itemRef,
  index,
  itemCount,
  onDragStart,
  onDragEnd,
  onDrop,
  onMoveDown,
  onMoveUp,
  onRemove,
  title,
}: ResumeRepeatableItemProps) {
  return (
    <section
      ref={itemRef}
      className="rounded-xl border bg-card p-4"
      onDragOver={(event) => {
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
      }}
      onDrop={(event) => {
        event.preventDefault()
        onDrop(event.dataTransfer.getData('text/plain'))
      }}
    >
      <header className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-medium">{title || `Entry ${index + 1}`}</h3>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Drag entry ${index + 1}`}
            className="min-h-11 min-w-11 cursor-grab active:cursor-grabbing"
            draggable
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = 'move'
              event.dataTransfer.setData('text/plain', itemId)
              onDragStart(itemId)
            }}
            onDragEnd={onDragEnd}
          >
            <FaGripVertical aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Move entry ${index + 1} up`}
            disabled={index === 0}
            onClick={onMoveUp}
          >
            <FaArrowUp aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Move entry ${index + 1} down`}
            disabled={index === itemCount - 1}
            onClick={onMoveDown}
          >
            <FaArrowDown aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove entry ${index + 1}`}
            onClick={onRemove}
          >
            <FaXmark aria-hidden="true" />
          </Button>
        </div>
      </header>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}
