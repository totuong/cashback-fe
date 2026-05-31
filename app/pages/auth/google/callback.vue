<template>
  <div class="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
    <!-- Spinning Loader -->
    <div class="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent shadow-md" />
    <h2 class="text-xl font-bold text-slate-100">Đang đăng nhập với Google...</h2>
    <p class="text-sm text-slate-400">Vui lòng chờ trong giây lát.</p>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

definePageMeta({ layout: 'auth', middleware: 'guest' })

const route = useRoute()
const api = useApi()
const authStore = useAuthStore()
const toast = useToast()

interface AuthTokenResponse {
  accessToken: string
  refreshToken: string
}

onMounted(async () => {
  const code = route.query.code as string
  if (!code) {
    toast.error('Không tìm thấy mã xác thực từ Google')
    await navigateTo('/auth/login')
    return
  }

  try {
    const redirectUri = `${window.location.origin}/auth/google/callback`
    
    // Gọi API verify của backend để lấy cặp JWT tokens
    const tokens = await api.get<AuthTokenResponse>('/api/auth/login/google/verify', {
      code,
      redirectUri
    })

    // Lưu accessToken và refreshToken vào Cookies
    const accessToken = useCookie('access_token', { maxAge: 60 * 60 * 24 * 7, path: '/' })
    const refreshToken = useCookie('refresh_token', { maxAge: 60 * 60 * 24 * 30, path: '/' })
    
    accessToken.value = tokens.accessToken
    refreshToken.value = tokens.refreshToken

    // Đồng bộ trạng thái người dùng (gọi API /api/auth/me qua fetchMe)
    await authStore.fetchMe()

    toast.success('Đăng nhập Google thành công!')
    await navigateTo('/dashboard')
  } catch (error: any) {
    console.error('Lỗi xác thực Google:', error)
    toast.error('Đăng nhập Google thất bại', error.message || 'Xác thực không hợp lệ')
    await navigateTo('/auth/login')
  }
})
</script>
