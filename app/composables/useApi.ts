import axios from 'axios'
import type { ApiResponse } from '~/types/api'

// Simple client-side cookie helper to avoid "Nuxt instance unavailable" error in interceptors
function getClientCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null
  return null
}

export const useApi = () => {
  const config = useRuntimeConfig()

  const client = axios.create({
    baseURL: config.public.apiBase as string,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
  })

  // Attach Authorization Bearer token dynamically if it exists
  client.interceptors.request.use((config) => {
    const token = getClientCookie('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  client.interceptors.response.use(
    (res) => res,
    (error) => {
      // Only redirect on client side using window.location to avoid Nuxt context issues
      if (import.meta.client && error.response?.status === 401) {
        const isAuthPage = window.location.pathname.startsWith('/auth')
        if (!isAuthPage) {
          window.location.href = '/auth/login'
        }
      }
      return Promise.reject(error)
    }
  )

  async function get<T>(url: string, params?: Record<string, any>): Promise<T> {
    const res = await client.get<ApiResponse<T>>(url, { params })
    if (!res.data.meta.success) throw new Error(res.data.meta.message || 'Lỗi API')
    return res.data.data as T
  }

  async function post<T, B = any>(url: string, body?: B, headers?: Record<string, string>): Promise<T> {
    const res = await client.post<ApiResponse<T>>(url, body, headers ? { headers } : undefined)
    if (!res.data.meta.success) throw new Error(res.data.meta.message || 'Lỗi API')
    return res.data.data as T
  }

  async function put<T, B = any>(url: string, body?: B, headers?: Record<string, string>): Promise<T> {
    const res = await client.put<ApiResponse<T>>(url, body, headers ? { headers } : undefined)
    if (!res.data.meta.success) throw new Error(res.data.meta.message || 'Lỗi API')
    return res.data.data as T
  }

  async function del<T>(url: string): Promise<T> {
    const res = await client.delete<ApiResponse<T>>(url)
    if (!res.data.meta.success) throw new Error(res.data.meta.message || 'Lỗi API')
    return res.data.data as T
  }

  return { get, post, put, del }
}
