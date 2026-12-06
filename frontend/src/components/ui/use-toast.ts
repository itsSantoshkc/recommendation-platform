import * as React from 'react'

export type ToastProps = {
  id: string
  title?: string
  description?: string
  action?: React.ReactNode
}

type ToastState = ToastProps & {
  className?: string
}

const TOAST_LIMIT = 5
const TOAST_REMOVE_DELAY = 3000

const toastListeners: Array<(toasts: ToastState[]) => void> = []

let count = 0

function generateId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

type ActionType =
  | { type: 'ADD_TOAST'; toast: ToastProps }
  | { type: 'UPDATE_TOAST'; toast: Partial<ToastProps> & { id: string } }
  | { type: 'DISMISS_TOAST'; toastId?: string }
  | { type: 'REMOVE_TOAST'; toastId?: string }

interface ToastStateProps {
  toasts: ToastState[]
}

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()

const addToRemoveQueue = (toastId: string) => {
  if (toastTimeouts.has(toastId)) {
    return
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({ type: 'REMOVE_TOAST', toastId })
  }, TOAST_REMOVE_DELAY)

  toastTimeouts.set(toastId, timeout)
}

export function reducer(
  state: ToastStateProps,
  action: ActionType,
): ToastStateProps {
  switch (action.type) {
    case 'ADD_TOAST':
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }

    case 'UPDATE_TOAST':
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t,
        ),
      }

    case 'DISMISS_TOAST': {
      const { toastId } = action

      if (!toastId) {
        state.toasts.forEach((t) => {
          addToRemoveQueue(t.id)
        })
      } else {
        addToRemoveQueue(toastId)
      }

      return state
    }

    case 'REMOVE_TOAST':
      if (!action.toastId) {
        return { ...state, toasts: [] }
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
  }
}

let currentState: ToastStateProps = { toasts: [] }

function dispatch(action: ActionType) {
  currentState = reducer(currentState, action)
  toastListeners.forEach((listener) => listener(currentState.toasts))
}

type Toast = Omit<ToastProps, 'id'> & {
  id?: string
}

export function toast({ ...props }: Toast) {
  const id = generateId()

  const update = (updatedProps: ToastProps) =>
    dispatch({ type: 'UPDATE_TOAST', toast: { ...updatedProps, id } })

  const dismiss = () => dispatch({ type: 'DISMISS_TOAST', toastId: id })

  dispatch({
    type: 'ADD_TOAST',
    toast: {
      id,
      ...props,
    },
  })

  return {
    id,
    dismiss,
    update,
  }
}

export function useToast() {
  const [toasts, setToasts] = React.useState<ToastState[]>(currentState.toasts)

  React.useEffect(() => {
    const listener = (nextToasts: ToastState[]) => {
      setToasts(nextToasts)
    }
    toastListeners.push(listener)
    return () => {
      const index = toastListeners.indexOf(listener)
      if (index > -1) {
        toastListeners.splice(index, 1)
      }
    }
  }, [])

  return {
    toasts,
    toast,
    dismiss: (toastId?: string) => dispatch({ type: 'DISMISS_TOAST', toastId }),
  }
}
