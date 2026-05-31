export default defineNuxtRouteMiddleware(async () => {
  const authStore = useAuthStore()
  const token = useCookie('access_token')

  if (!authStore.isLoggedIn) {
    if (token.value) {
      await authStore.fetchMe()
    }
    if (!authStore.isLoggedIn) {
      return navigateTo('/auth/login')
    }
  }
})
