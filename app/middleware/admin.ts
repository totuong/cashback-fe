export default defineNuxtRouteMiddleware(async () => {
  const authStore = useAuthStore()
  if (!authStore.isLoggedIn) {
    await authStore.fetchMe()
  }
  if (!authStore.isLoggedIn) {
    return navigateTo('/auth/login')
  }
  if (!authStore.isAdmin) {
    return navigateTo('/dashboard')
  }
})
