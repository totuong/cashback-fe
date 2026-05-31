<template>
  <AppCard class="fade-in">
    <h2 class="text-xl font-bold text-slate-100 mb-1">Đăng nhập</h2>
    <p class="text-sm text-slate-500 mb-6">Chào mừng trở lại! Nhập thông tin để tiếp tục.</p>

    <form @submit.prevent="handleLogin" class="space-y-4">
      <AppInput
        v-model="form.email"
        label="Email hoặc Tên đăng nhập"
        type="text"
        placeholder="you@example.com hoặc username"
        :error="errors.email"
        required
      />
      <AppInput
        v-model="form.password"
        label="Mật khẩu"
        :type="showPassword ? 'text' : 'password'"
        placeholder="••••••••"
        :error="errors.password"
        required
      >
        <template #suffix>
          <button type="button" @click="showPassword = !showPassword" class="text-slate-400 hover:text-slate-200 transition-colors">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path v-if="!showPassword" stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              <path v-else stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
            </svg>
          </button>
        </template>
      </AppInput>

      <div class="flex items-center justify-between text-sm">
        <label class="flex items-center gap-2 text-slate-400 cursor-pointer">
          <input type="checkbox" v-model="form.remember" class="w-4 h-4 rounded accent-indigo-500" />
          Ghi nhớ
        </label>
        <NuxtLink to="/auth/forgot" class="text-indigo-400 hover:text-indigo-300 transition-colors">
          Quên mật khẩu?
        </NuxtLink>
      </div>

      <AppButton type="submit" class="w-full" size="lg" :loading="loading">
        Đăng nhập
      </AppButton>
    </form>

    <!-- Divider -->
    <div class="relative my-5">
      <div class="absolute inset-0 flex items-center">
        <div class="w-full border-t border-white/8" />
      </div>
      <div class="relative flex justify-center">
        <span class="px-3 text-xs text-slate-500" style="background: rgba(13,13,26,0.95);">hoặc</span>
      </div>
    </div>

    <!-- Google OAuth -->
    <button
      type="button"
      @click="handleGoogleLogin"
      class="flex items-center justify-center gap-3 w-full glass glass-hover rounded-xl px-4 py-2.5 text-sm font-medium text-slate-200 border border-white/10 transition-all hover:border-indigo-500/30 cursor-pointer"
    >
      <svg class="w-5 h-5" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      Tiếp tục với Google
    </button>

    <p class="text-center text-sm text-slate-500 mt-5">
      Chưa có tài khoản?
      <NuxtLink to="/auth/register" class="text-indigo-400 hover:text-indigo-300 font-medium transition-colors ml-1">
        Đăng ký ngay
      </NuxtLink>
    </p>
  </AppCard>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'guest', layout: 'auth' })

const config = useRuntimeConfig()
const apiBase = config.public.apiBase
const authStore = useAuthStore()
const toast = useToast()
const api = useApi()

const loading = ref(false)
const showPassword = ref(false)

const form = reactive({ email: '', password: '', remember: false })
const errors = reactive({ email: '', password: '' })

function validate() {
  errors.email = ''
  errors.password = ''
  let ok = true
  if (!form.email) { 
    errors.email = 'Tài khoản không được trống'
    ok = false 
  } else if (form.email.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { 
    errors.email = 'Email không hợp lệ'
    ok = false 
  }
  if (!form.password) { errors.password = 'Mật khẩu không được trống'; ok = false }
  return ok
}

async function handleLogin() {
  if (!validate()) return
  loading.value = true
  try {
    interface AuthTokenResponse {
      accessToken: string
      refreshToken: string
    }
    
    const tokens = await api.post<AuthTokenResponse>('/api/auth/login', {
      usernameOrEmail: form.email,
      password: form.password,
    })

    // Lưu tokens vào Cookies
    const accessToken = useCookie('access_token', { maxAge: 60 * 60 * 24 * 7, path: '/' })
    const refreshToken = useCookie('refresh_token', { maxAge: 60 * 60 * 24 * 30, path: '/' })
    
    accessToken.value = tokens.accessToken
    refreshToken.value = tokens.refreshToken

    // Đồng bộ thông tin người dùng
    await authStore.fetchMe()

    toast.success('Đăng nhập thành công', `Xin chào ${authStore.user?.fullName || authStore.user?.username || form.email}!`)
    await navigateTo('/dashboard')
  } catch (e: any) {
    toast.error('Đăng nhập thất bại', e?.message || 'Tài khoản hoặc mật khẩu không đúng')
  } finally {
    loading.value = false
  }
}

async function handleGoogleLogin() {
  try {
    const redirectUri = `${window.location.origin}/auth/google/callback`
    const url = await api.get<string>('/api/auth/login/google/url', { redirectUri })
    if (url) {
      window.location.href = url
    }
  } catch (e: any) {
    toast.error('Lỗi khởi tạo đăng nhập Google', e.message || 'Không thể lấy URL đăng nhập')
  }
}
</script>
