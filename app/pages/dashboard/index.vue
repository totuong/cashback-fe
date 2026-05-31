<template>
  <div class="space-y-6">
    <!-- Welcome Banner -->
    <div class="relative overflow-hidden rounded-2xl p-6" style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #a855f7 100%);">
      <div class="absolute inset-0 opacity-20" style="background-image: radial-gradient(circle at 20% 50%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.15) 0%, transparent 40%);" />
      <div class="relative z-10 flex items-center justify-between">
        <div>
          <p class="text-indigo-200 text-sm font-medium mb-1">Chào mừng trở lại 👋</p>
          <h2 class="text-2xl font-bold text-white">{{ authStore.user?.fullName || authStore.user?.username }}</h2>
          <p class="text-indigo-200 text-sm mt-1">Mã giới thiệu: <span class="font-mono font-bold text-white">{{ authStore.user?.referralCode }}</span></p>
        </div>
        <div class="hidden sm:flex w-20 h-20 rounded-2xl bg-white/10 items-center justify-center">
          <svg class="w-10 h-10 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>
    </div>

    <!-- Wallet Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <WalletStatCard
        label="Số dư khả dụng"
        :value="wallet?.balance ?? 0"
        icon="💰"
        color="indigo"
        :loading="walletLoading"
      />
      <WalletStatCard
        label="Đang chờ duyệt"
        :value="wallet?.pendingBalance ?? 0"
        icon="⏳"
        color="amber"
        :loading="walletLoading"
      />
      <WalletStatCard
        label="Tổng đã kiếm"
        :value="wallet?.totalEarned ?? 0"
        icon="📈"
        color="emerald"
        :loading="walletLoading"
      />
      <WalletStatCard
        label="Đã rút"
        :value="wallet?.totalWithdrawn ?? 0"
        icon="🏦"
        color="violet"
        :loading="walletLoading"
      />
    </div>

    <!-- Quick actions + Recent transactions -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Quick actions -->
      <AppCard title="Thao tác nhanh" class="lg:col-span-1">
        <div class="space-y-3">
          <NuxtLink to="/orders" class="flex items-center gap-3 p-3 rounded-xl glass-hover transition-all cursor-pointer glass">
            <div class="w-9 h-9 rounded-lg bg-indigo-500/15 flex items-center justify-center text-lg">📋</div>
            <div>
              <p class="text-sm font-medium text-slate-200">Xem đơn hàng</p>
              <p class="text-xs text-slate-500">Lịch sử mua sắm</p>
            </div>
            <svg class="w-4 h-4 text-slate-500 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
          </NuxtLink>
          <NuxtLink to="/withdraw" class="flex items-center gap-3 p-3 rounded-xl glass-hover transition-all cursor-pointer glass">
            <div class="w-9 h-9 rounded-lg bg-emerald-500/15 flex items-center justify-center text-lg">💳</div>
            <div>
              <p class="text-sm font-medium text-slate-200">Rút tiền</p>
              <p class="text-xs text-slate-500">Chuyển về ngân hàng</p>
            </div>
            <svg class="w-4 h-4 text-slate-500 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
          </NuxtLink>
          <NuxtLink to="/affiliate" class="flex items-center gap-3 p-3 rounded-xl glass-hover transition-all cursor-pointer glass">
            <div class="w-9 h-9 rounded-lg bg-violet-500/15 flex items-center justify-center text-lg">🔗</div>
            <div>
              <p class="text-sm font-medium text-slate-200">Affiliate</p>
              <p class="text-xs text-slate-500">Mời bạn bè, nhận hoa hồng</p>
            </div>
            <svg class="w-4 h-4 text-slate-500 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
          </NuxtLink>
        </div>
      </AppCard>

      <!-- Recent transactions -->
      <AppCard title="Giao dịch gần đây" class="lg:col-span-2">
        <template #header>
          <NuxtLink to="/orders" class="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">Xem tất cả →</NuxtLink>
        </template>

        <div v-if="txLoading" class="space-y-3">
          <div v-for="i in 4" :key="i" class="h-12 rounded-xl shimmer" />
        </div>

        <div v-else-if="transactions.length === 0" class="text-center py-8">
          <p class="text-3xl mb-2">📭</p>
          <p class="text-sm text-slate-500">Chưa có giao dịch nào</p>
        </div>

        <div v-else class="space-y-2">
          <div
            v-for="tx in transactions"
            :key="tx.id"
            class="flex items-center gap-3 p-3 rounded-xl hover:bg-white/3 transition-colors"
          >
            <div :class="['w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold shrink-0', txIconClass(tx.transactionType)]">
              {{ txIcon(tx.transactionType) }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-slate-200 truncate">{{ tx.description || tx.transactionType }}</p>
              <p class="text-xs text-slate-500">{{ formatDate(tx.createdAt) }}</p>
            </div>
            <span :class="['text-sm font-semibold shrink-0', tx.amount >= 0 ? 'text-emerald-400' : 'text-red-400']">
              {{ tx.amount >= 0 ? '+' : '' }}{{ formatVND(tx.amount) }}
            </span>
          </div>
        </div>
      </AppCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { WalletDashboard, TransactionItem } from '~/types/api'

definePageMeta({ middleware: 'auth' })

const authStore = useAuthStore()
const api = useApi()

const wallet = ref<WalletDashboard | null>(null)
const walletLoading = ref(true)
const transactions = ref<TransactionItem[]>([])
const txLoading = ref(true)

onMounted(async () => {
  await Promise.all([fetchWallet(), fetchTransactions()])
})

async function fetchWallet() {
  try {
    wallet.value = await api.get<WalletDashboard>('/api/wallet/dashboard')
  } catch {} finally { walletLoading.value = false }
}

async function fetchTransactions() {
  try {
    const data = await api.get<TransactionItem[]>('/api/wallet/transactions', { page: 0, size: 5 })
    transactions.value = Array.isArray(data) ? data : []
  } catch {} finally { txLoading.value = false }
}

function formatVND(amount: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
}

function formatDate(d?: string) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function txIcon(type: string) {
  const map: Record<string, string> = { CASHBACK: '💰', REFERRAL: '👥', WITHDRAWAL: '🏦', DEPOSIT: '📥' }
  return map[type] || '💱'
}

function txIconClass(type: string) {
  const map: Record<string, string> = {
    CASHBACK: 'bg-emerald-500/15 text-emerald-400',
    REFERRAL: 'bg-violet-500/15 text-violet-400',
    WITHDRAWAL: 'bg-red-500/15 text-red-400',
    DEPOSIT: 'bg-blue-500/15 text-blue-400',
  }
  return map[type] || 'bg-slate-500/15 text-slate-400'
}
</script>
