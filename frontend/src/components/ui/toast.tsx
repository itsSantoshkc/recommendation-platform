import * as React from 'react'
import { X } from 'lucide-react'

import { useToast } from './use-toast'
import { Button } from './button'

export function ToastViewer() {
  const { toasts } = useToast()

  return (
    <div className="flex flex-col gap-2">
      {toasts.map(({ id, title, description, action }) => (
        <ToastAction
          key={id}
          id={id}
          title={title}
          description={description}
          action={action}
        />
      ))}
    </div>
  )
}

function ToastAction({
  id,
  title,
  description,
}: {
  id: string
  title?: string
  description?: string
  action?: React.ReactNode
}) {
  const { dismiss } = useToast()

  return (
    <div className="animate-in slide-in-from-bottom-4 sm:slide-in-from-bottom-2 sm:slide-in-from-right-2 z-[100]">
      <div className="bg-background border border-border rounded-lg shadow-lg p-4 flex items-start gap-3 opacity-100 animate-in fade-in duration-200">
        <div className="flex flex-col gap-1">
          {title && <h3 className="font-semibold text-foreground">{title}</h3>}
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        <Button
          className="absolute top-2 right-2 h-6 w-6 p-0 text-muted-foreground hover:text-destructive transition-colors"
          size="icon"
          variant="ghost"
          onClick={() => dismiss(id)}
        >
          <X size={14} strokeWidth={2} />
        </Button>
      </div>
    </div>
  )
}

export function Toaster(props: { className?: string }) {
  return (
    <div
      className={React.useMemo(
        () =>
          'fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:max-w-none',
        [],
      )}
      {...props}
    >
      <ToastViewer />
    </div>
  )
}
