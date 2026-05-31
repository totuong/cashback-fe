export interface Toast {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
}

// Module-level state — toasts are client-only UI, never added during SSR
// so module caching across requests is safe
const _toasts = shallowRef<Toast[]>([])

export const useToast = () => {
  function add(toast: Omit<Toast, 'id'>) {
    if (import.meta.server) return // no toasts on server

    const id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)
    const t: Toast = { id, duration: 4000, ...toast }
    _toasts.value = [..._toasts.value, t]

    if (t.duration && t.duration > 0) {
      setTimeout(() => remove(id), t.duration)
    }
  }

  function remove(id: string) {
    _toasts.value = _toasts.value.filter((t) => t.id !== id)
  }

  function success(title: string, message?: string) {
    add({ type: 'success', title, message })
  }

  function error(title: string, message?: string) {
    add({ type: 'error', title, message, duration: 6000 })
  }

  function warning(title: string, message?: string) {
    add({ type: 'warning', title, message })
  }

  function info(title: string, message?: string) {
    add({ type: 'info', title, message })
  }

  return { toasts: _toasts, add, remove, success, error, warning, info }
}
