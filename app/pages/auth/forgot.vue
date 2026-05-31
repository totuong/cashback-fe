<template>
  <AppCard class="fade-in">
    <template v-if="!sent">
      <div class="mb-6">
        <h2 class="text-xl font-bold text-slate-100 mb-1">Quên mật khẩu</h2>
        <p class="text-sm text-slate-500">Nhập email đã đăng ký, chúng tôi sẽ gửi link đặt lại mật khẩu.</p>
      </div>
      <form @submit.prevent="handleForgot" class="space-y-4">
        <AppInput v-model="email" label="Email" type="email" placeholder="you@example.com" :error="error" required />
        <AppButton type="submit" class="w-full" size="lg" :loading="loading">Gửi link đặt lại</AppButton>
      </form>
    </template>

    <template v-else>
      <div class="text-center">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center mb-5">
          <svg class="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h2 class="text-xl font-bold text-slate-100 mb-2">Email đã được gửi!</h2>
        <p class="text-sm text-slate-400 mb-6">Kiểm tra hộp thư của <span class="text-indigo-400">{{ email }}</span> để đặt lại mật khẩu.</p>
        
        <!-- Resend Reset Password Email Button -->
        <div class="mb-5">
          <button
            type="button"
            @click="handleResend"
            :disabled="resending || countdown > 0"
            class="text-xs font-semibold text-indigo-400 hover:text-indigo-300 disabled:text-slate-500 transition-colors cursor-pointer disabled:cursor-not-allowed bg-transparent border-0 focus:outline-none"
          >
            <span v-if="resending" class="inline-block animate-spin mr-1">🔄</span>
            {{ countdown > 0 ? `Gửi lại email sau ${countdown}s` : 'Không nhận được email? Gửi lại' }}
          </button>
        </div>

        <NuxtLink to="/auth/login">
          <AppButton variant="secondary" class="w-full">Quay lại đăng nhập</AppButton>
        </NuxtLink>
      </div>
    </template>

    <p class="text-center text-sm text-slate-500 mt-5">
      <NuxtLink to="/auth/login" class="text-indigo-400 hover:text-indigo-300 transition-colors flex items-center justify-center gap-1.5">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Quay lại đăng nhập
      </NuxtLink>
    </p>
  </AppCard>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'

definePageMeta({ middleware: 'guest', layout: 'auth' })

const api = useApi()
const toast = useToast()
const email = ref('')
const error = ref('')
const loading = ref(false)
const sent = ref(false)

const resending = ref(false)
const countdown = ref(0)
let timer: any = null

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

async function handleForgot() {
  error.value = ''
  if (!email.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    error.value = 'Email không hợp lệ'; return
  }
  loading.value = true
  try {
    await api.post('/api/auth/forgot-password', { email: email.value })
    sent.value = true
  } catch (e: any) {
    toast.error('Lỗi', e?.message)
  } finally {
    loading.value = false
  }
}

async function handleResend() {
  if (!email.value) return

  resending.value = true
  try {
    const appUrl = window.location.origin
    await api.post('/api/auth/resend-reset-password-email', { email: email.value }, { 'X-APP-URL': appUrl })
    toast.success('Đã gửi lại email khôi phục mật khẩu thành công!')
    
    // Start countdown
    countdown.value = 60
    timer = setInterval(() => {
      if (countdown.value > 0) {
        countdown.value--
      } else {
        if (timer) clearInterval(timer)
      }
    }, 1000)
  } catch (e: any) {
    toast.error('Gửi lại email thất bại', e.message || 'Lỗi hệ thống')
  } finally {
    resending.value = false
  }
}
</script>
