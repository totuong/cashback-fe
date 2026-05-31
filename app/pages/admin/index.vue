<template>
  <div class="space-y-6">
    <!-- Summary cards -->
    <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
      <AdminStatCard label="Tổng người dùng" :value="summary?.totalUsers ?? 0" icon="👥" color="indigo" :loading="loading" />
      <AdminStatCard label="Đang hoạt động" :value="summary?.activeUsers ?? 0" icon="✅" color="emerald" :loading="loading" />
      <AdminStatCard label="Chờ xác thực" :value="summary?.pendingUsers ?? 0" icon="⏳" color="amber" :loading="loading" />
      <AdminStatCard label="Đơn hôm nay" :value="summary?.ordersToday ?? 0" icon="📦" color="blue" :loading="loading" number />
      <AdminStatCard label="Doanh số hôm nay" :value="summary?.totalSalesToday ?? 0" icon="💰" color="violet" :loading="loading" />
    </div>

    <!-- Chart + Quick links -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Chart -->
      <AppCard title="Xu hướng đơn hàng (7 ngày)" class="lg:col-span-2">
        <div class="h-64">
          <ClientOnly>
            <Line v-if="chartData" :data="chartData" :options="chartOptions" />
          </ClientOnly>
          <div v-if="loading" class="h-full flex items-center justify-center">
            <div class="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </AppCard>


      <!-- Quick links -->
      <AppCard title="Quản lý nhanh">
        <div class="space-y-3">
          <NuxtLink v-for="link in adminLinks" :key="link.to" :to="link.to"
            class="flex items-center gap-3 p-3 rounded-xl glass glass-hover cursor-pointer transition-all">
            <div :class="['w-9 h-9 rounded-lg flex items-center justify-center text-lg', link.bg]">{{ link.icon }}</div>
            <div>
              <p class="text-sm font-medium text-slate-200">{{ link.label }}</p>
              <p class="text-xs text-slate-500">{{ link.desc }}</p>
            </div>
            <svg class="w-4 h-4 text-slate-500 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
          </NuxtLink>
        </div>
      </AppCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Line } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import type { AdminSummary } from '~/types/api'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)
definePageMeta({ middleware: 'admin', layout: 'admin' })

const api = useApi()
const summary = ref<AdminSummary | null>(null)
const loading = ref(true)

const chartData = ref<any>(null)
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } },
    y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } },
  },
}

onMounted(async () => {
  try {
    summary.value = await api.get<AdminSummary>('/api/admin/summary')
    // Mock chart data (replace with real API when available)
    const labels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
    chartData.value = {
      labels,
      datasets: [{
        label: 'Đơn hàng',
        data: [12, 19, 8, 24, 17, 31, 15],
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99,102,241,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#6366f1',
        pointRadius: 4,
      }],
    }
  } catch {} finally { loading.value = false }
})

const adminLinks = [
  { to: '/admin/users', label: 'Người dùng', desc: 'Xem & quản lý tài khoản', icon: '👤', bg: 'bg-indigo-500/15' },
  { to: '/admin/orders', label: 'Đơn hàng', desc: 'Xem tất cả đơn hàng', icon: '📋', bg: 'bg-blue-500/15' },
  { to: '/admin/withdrawals', label: 'Rút tiền', desc: 'Duyệt yêu cầu rút tiền', icon: '💸', bg: 'bg-amber-500/15' },
]
</script>
