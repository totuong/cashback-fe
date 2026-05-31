<template>
  <div class="space-y-6">
    <!-- Generate Link Form -->
    <GenerateLinkForm />

    <!-- Referral code card -->
    <div class="relative overflow-hidden rounded-2xl p-6" style="background: linear-gradient(135deg, #7c3aed, #a855f7, #ec4899);">
      <div class="absolute inset-0 opacity-10" style="background-image: radial-gradient(circle at 30% 50%, white 0%, transparent 60%);" />
      <div class="relative z-10">
        <p class="text-purple-200 text-sm mb-1">Mã giới thiệu của bạn</p>
        <div class="flex items-center gap-3 mt-2">
          <span class="text-3xl font-black text-white font-mono tracking-widest">{{ authStore.user?.referralCode }}</span>
          <button
            @click="copyCode"
            class="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium text-white transition-all"
          >
            <svg v-if="!copied" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            <svg v-else class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
            {{ copied ? 'Đã sao chép!' : 'Sao chép' }}
          </button>
        </div>
        <p class="text-purple-200/70 text-xs mt-2">Chia sẻ mã này để nhận hoa hồng khi người được giới thiệu mua hàng</p>
      </div>
    </div>

    <!-- Share link -->
    <AppCard title="Link giới thiệu">
      <div class="flex gap-2">
        <div class="flex-1 glass rounded-xl px-4 py-2.5 text-sm text-slate-400 font-mono truncate border border-white/8">
          {{ referralLink }}
        </div>
        <AppButton variant="secondary" @click="copyLink">
          <svg v-if="!copiedLink" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
          <svg v-else class="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
          {{ copiedLink ? 'Đã sao chép' : 'Sao chép link' }}
        </AppButton>
      </div>

      <!-- Share buttons -->
      <div class="flex gap-2 mt-4">
        <a :href="`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`" target="_blank"
          class="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl glass glass-hover text-sm font-medium text-slate-300 border border-white/8 transition-all">
          <span class="text-base">📘</span> Facebook
        </a>
        <a :href="`https://zalo.me/share/url?url=${encodeURIComponent(referralLink)}&title=${encodeURIComponent('Tham gia CashBack nhận hoàn tiền ngay!')}`" target="_blank"
          class="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl glass glass-hover text-sm font-medium text-slate-300 border border-white/8 transition-all">
          <span class="text-base">💬</span> Zalo
        </a>
        <a :href="`https://twitter.com/intent/tweet?text=${encodeURIComponent('Tham gia CashBack để nhận hoàn tiền: ' + referralLink)}`" target="_blank"
          class="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl glass glass-hover text-sm font-medium text-slate-300 border border-white/8 transition-all">
          <span class="text-base">🐦</span> Twitter
        </a>
      </div>
    </AppCard>

    <!-- Referrals list -->
    <AppCard title="Danh sách giới thiệu" :subtitle="`${referrals.length} người`">
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 4" :key="i" class="h-12 rounded-xl shimmer" />
      </div>

      <div v-else-if="referrals.length === 0" class="text-center py-10">
        <p class="text-4xl mb-3">👥</p>
        <p class="text-slate-400 font-medium">Chưa có người được giới thiệu</p>
        <p class="text-sm text-slate-600 mt-1">Chia sẻ link để bắt đầu nhận hoa hồng</p>
      </div>

      <div v-else class="space-y-2">
        <div
          v-for="ref in referrals"
          :key="ref.id"
          class="flex items-center gap-3 p-3 rounded-xl hover:bg-white/3 transition-colors"
        >
          <div class="w-9 h-9 rounded-full gradient-bg flex items-center justify-center text-sm font-bold text-white shrink-0">
            {{ ref.fullName?.charAt(0) || ref.username?.charAt(0) || '?' }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-slate-200">{{ ref.fullName || ref.username }}</p>
            <p class="text-xs text-slate-500">{{ ref.email }}</p>
          </div>
          <div class="text-right">
            <AppBadge :variant="ref.status === 'ACTIVE' ? 'success' : 'warning'" dot>{{ ref.status === 'ACTIVE' ? 'Hoạt động' : 'Chờ xác thực' }}</AppBadge>
            <p class="text-xs text-slate-600 mt-1">{{ formatDate(ref.createdAt) }}</p>
          </div>
        </div>
      </div>
    </AppCard>
  </div>
</template>

<script setup lang="ts">
import type { ReferralItem } from '~/types/api'

definePageMeta({ middleware: 'auth' })

const authStore = useAuthStore()
const api = useApi()
const toast = useToast()
const config = useRuntimeConfig()

const referrals = ref<ReferralItem[]>([])
const loading = ref(true)
const copied = ref(false)
const copiedLink = ref(false)

const referralLink = computed(() =>
  `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/register?ref=${authStore.user?.referralCode || ''}`
)

onMounted(fetchReferrals)

async function fetchReferrals() {
  try { referrals.value = await api.get<ReferralItem[]>('/api/affiliate/referrals') }
  catch {} finally { loading.value = false }
}

async function copyCode() {
  if (!authStore.user?.referralCode) return
  await navigator.clipboard.writeText(authStore.user.referralCode)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}

async function copyLink() {
  await navigator.clipboard.writeText(referralLink.value)
  copiedLink.value = true
  toast.success('Đã sao chép link!')
  setTimeout(() => (copiedLink.value = false), 2000)
}

function formatDate(d?: string) { return d ? new Date(d).toLocaleDateString('vi-VN') : '' }
</script>
