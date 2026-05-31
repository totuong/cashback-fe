<template>
  <AppCard class="fade-in">
    <template v-if="!done">
      <h2 class="text-xl font-bold text-slate-100 mb-1">Đặt lại mật khẩu</h2>
      <p class="text-sm text-slate-500 mb-6">Nhập mật khẩu mới cho tài khoản của bạn.</p>

      <form @submit.prevent="handleReset" class="space-y-4">
        <AppInput v-model="form.password" label="Mật khẩu mới" type="password" placeholder="Tối thiểu 8 ký tự" :error="errors.password" required />
        <AppInput v-model="form.confirmPassword" label="Xác nhận mật khẩu" type="password" placeholder="••••••••" :error="errors.confirmPassword" required />
        <AppButton type="submit" class="w-full" size="lg" :loading="loading">Đặt lại mật khẩu</AppButton>
      </form>
    </template>

    <template v-else>
      <div class="text-center">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center mb-5">
          <svg class="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 class="text-xl font-bold text-slate-100 mb-2">Đặt lại thành công!</h2>
        <p class="text-sm text-slate-400 mb-6">Bạn có thể đăng nhập bằng mật khẩu mới ngay bây giờ.</p>
        <NuxtLink to="/auth/login">
          <AppButton class="w-full" size="lg">Đăng nhập ngay</AppButton>
        </NuxtLink>
      </div>
    </template>
  </AppCard>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const route = useRoute()
const api = useApi()
const toast = useToast()
const loading = ref(false)
const done = ref(false)
const form = reactive({ password: '', confirmPassword: '' })
const errors = reactive({ password: '', confirmPassword: '' })

async function handleReset() {
  errors.password = ''; errors.confirmPassword = ''
  if (form.password.length < 8) { errors.password = 'Tối thiểu 8 ký tự'; return }
  if (form.password !== form.confirmPassword) { errors.confirmPassword = 'Mật khẩu không khớp'; return }
  loading.value = true
  try {
    await api.post('/api/auth/reset-password', { token: route.query.token, newPassword: form.password })
    done.value = true
  } catch (e: any) {
    toast.error('Lỗi', e?.message)
  } finally {
    loading.value = false
  }
}
</script>
