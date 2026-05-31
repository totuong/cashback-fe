<script setup lang="ts">
// Redirect / → /dashboard or /auth/login
const authStore = useAuthStore()
await authStore.fetchMe()
if (authStore.isLoggedIn) {
  await navigateTo('/dashboard')
} else {
  await navigateTo('/auth/login')
}
</script>
