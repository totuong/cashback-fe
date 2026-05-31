export default defineNuxtRouteMiddleware(async () => {
  const authStore = useAuthStore()
  const token = useCookie('access_token')
  
  if (!authStore.isLoggedIn && token.value) {
    await authStore.fetchMe()
  }
  if (authStore.isLoggedIn) {
    return navigateTo('/dashboard')
  }
})
