<template>
  <AppCard class="fade-in text-center">
    <!-- Sent state -->
    <template v-if="route.query.sent && !route.query.token">
      <div class="w-16 h-16 mx-auto rounded-2xl bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center mb-5">
        <svg class="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </div>
      <h2 class="text-xl font-bold text-slate-100 mb-2">Kiểm tra email của bạn</h2>
      <p class="text-sm text-slate-400 mb-2">
        Chúng tôi đã gửi link xác thực đến
        <span class="text-indigo-400 font-medium">{{ route.query.email }}</span>
      </p>
      <p class="text-xs text-slate-500 mb-6">Link có hiệu lực trong 24 giờ. Kiểm tra hộp thư spam nếu không thấy email.</p>
      
      <!-- Resend Verification Email Button -->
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
    </template>

    <!-- Token verification -->
    <template v-else-if="route.query.token">
      <div v-if="verifying" class="py-6">
        <div class="w-12 h-12 mx-auto rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-4" />
        <p class="text-slate-400">Đang xác thực...</p>
      </div>
      <template v-else-if="verified">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center mb-5">
          <svg class="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 class="text-xl font-bold text-slate-100 mb-2">Xác thực thành công!</h2>
        <p class="text-sm text-slate-400 mb-6">Tài khoản đã được kích hoạt. Đăng nhập để bắt đầu.</p>
        <NuxtLink to="/auth/login">
          <AppButton class="w-full" size="lg">Đăng nhập ngay</AppButton>
        </NuxtLink>
      </template>
      <template v-else>
        <div class="w-16 h-16 mx-auto rounded-2xl bg-red-500/15 border border-red-500/20 flex items-center justify-center mb-5">
          <svg class="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 class="text-xl font-bold text-slate-100 mb-2">Link không hợp lệ</h2>
        <p class="text-sm text-slate-400 mb-6">{{ errorMsg || 'Link xác thực đã hết hạn hoặc không đúng.' }}</p>
        <NuxtLink to="/auth/register">
          <AppButton variant="secondary" class="w-full">Đăng ký lại</AppButton>
        </NuxtLink>
      </template>
    </template>
  </AppCard>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

definePageMeta({ layout: 'auth' })

const route = useRoute()
const api = useApi()
const toast = useToast()

const verifying = ref(false)
const verified = ref(false)
const errorMsg = ref('')

const resending = ref(false)
const countdown = ref(0)
let timer: any = null

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

async function handleResend() {
  const email = route.query.email as string
  if (!email) return

  resending.value = true
  try {
    const appUrl = window.location.origin
    await api.post('/api/auth/resend-verification-email', { email }, { 'X-APP-URL': appUrl })
    toast.success('Đã gửi lại email xác thực thành công!')
    
    // Start 60s countdown
    countdown.value = 60
    timer = setInterval(() => {
      if (countdown.value > 0) {
        countdown.value--
      } else {
        if (timer) clearInterval(timer)
      }
    }, 1000)
  } catch (e: any) {
    toast.error('Gửi lại email xác thực thất bại', e.message || 'Lỗi hệ thống')
  } finally {
    resending.value = false
  }
}

onMounted(async () => {
  const token = route.query.token as string
  if (token) {
    verifying.value = true
    try {
      await api.get('/api/auth/verify-email', { token })
      verified.value = true
    } catch (e: any) {
      errorMsg.value = e?.message || 'Link không hợp lệ'
    } finally {
      verifying.value = false
    }
  }
})
</script>
