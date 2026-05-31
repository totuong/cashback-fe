import { defineStore } from 'pinia'
import type { ProfileResponse } from '~/types/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<ProfileResponse | null>(null)
  const loading = ref(false)

  const isLoggedIn = computed(() => !!user.value)
  // const isLoggedIn = computed(() => !!user.value)
  const isAdmin = computed(() =>
    user.value?.roles?.includes('ROLE_ADMIN') || false
  )

  async function fetchMe() {
    const api = useApi()
    try {
      loading.value = true
      user.value = await api.get<ProfileResponse>('/api/auth/me')
    } catch {
      user.value = null
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    const api = useApi()
    try {
      await api.post('/api/auth/logout')
    } catch {}
    user.value = null

    // Clear JWT cookies
    const accessToken = useCookie('access_token', { path: '/' })
    const refreshToken = useCookie('refresh_token', { path: '/' })
    accessToken.value = null
    refreshToken.value = null

    await navigateTo('/auth/login')
  }

  function setUser(u: ProfileResponse) {
    user.value = u
  }

  function clearUser() {
    user.value = null
  }

  return { user, loading, isLoggedIn, isAdmin, fetchMe, logout, setUser, clearUser }
})
