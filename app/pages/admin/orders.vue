<template>
  <div class="space-y-6">
    <AppCard>
      <div class="flex flex-col sm:flex-row gap-3">
        <AppInput v-model="search" placeholder="Tìm theo mã đơn, sản phẩm..." class="flex-1">
          <template #prefix><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg></template>
        </AppInput>
        <select v-model="statusFilter" class="glass border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-violet-500/60 outline-none" style="background: rgba(255,255,255,0.04);">
          <option value="">Tất cả trạng thái</option>
          <option value="PENDING">Chờ xử lý</option>
          <option value="CONFIRMED">Đã xác nhận</option>
          <option value="COMPLETED">Hoàn thành</option>
          <option value="CANCELLED">Đã huỷ</option>
        </select>
        <AppButton variant="secondary" @click="fetchOrders">Làm mới</AppButton>
      </div>
    </AppCard>

    <AppCard title="Tất cả đơn hàng" :subtitle="`${total} đơn`">
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 8" :key="i" class="h-14 rounded-xl shimmer" />
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-white/8">
              <th class="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Sản phẩm</th>
              <th class="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Platform</th>
              <th class="text-right py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Doanh số</th>
              <th class="text-right py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Cashback</th>
              <th class="text-right py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Hoa hồng</th>
              <th class="text-center py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Trạng thái</th>
              <th class="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ngày</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/4">
            <tr v-for="order in orders" :key="order.id" class="hover:bg-white/2 transition-colors">
              <td class="py-3 px-2">
                <p class="font-medium text-slate-200 truncate max-w-[180px]">{{ order.productName || 'Sản phẩm' }}</p>
                <p class="text-xs text-slate-500 font-mono">{{ order.platformOrderId }}</p>
              </td>
              <td class="py-3 px-2"><AppBadge variant="info">{{ order.platform }}</AppBadge></td>
              <td class="py-3 px-2 text-right font-medium text-slate-200">{{ formatVND(order.totalSalesAmount) }}</td>
              <td class="py-3 px-2 text-right text-emerald-400">{{ formatVND(order.userCashbackAmount) }}</td>
              <td class="py-3 px-2 text-right text-violet-400">{{ formatVND(order.referralCommissionAmount) }}</td>
              <td class="py-3 px-2 text-center">
                <AppBadge :variant="statusVariant(order.status)" dot>{{ statusLabel(order.status) }}</AppBadge>
              </td>
              <td class="py-3 px-2 text-xs text-slate-500">{{ formatDate(order.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <AppPagination v-if="totalPages > 1" :current-page="page" :total-pages="totalPages" :total="total" @change="p => { page = p; fetchOrders() }" />
    </AppCard>
  </div>
</template>

<script setup lang="ts">
import type { OrderResponse, PageResponse } from '~/types/api'

definePageMeta({ middleware: 'admin', layout: 'admin' })

const api = useApi()
const orders = ref<OrderResponse[]>([])
const loading = ref(true)
const search = ref('')
const statusFilter = ref('')
const page = ref(1)
const totalPages = ref(1)
const total = ref(0)

onMounted(fetchOrders)

async function fetchOrders() {
  loading.value = true
  try {
    const data = await api.get<PageResponse<OrderResponse>>('/api/admin/orders', {
      page: page.value - 1, size: 10,
      status: statusFilter.value || undefined,
    })
    orders.value = data.content
    totalPages.value = data.totalPages
    total.value = data.totalElements
  } catch {} finally { loading.value = false }
}

function formatVND(n: number) { return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n) }
function formatDate(d?: string) { return d ? new Date(d).toLocaleDateString('vi-VN') : '' }
function statusLabel(s: string) { return { PENDING: 'Chờ xử lý', CONFIRMED: 'Đã xác nhận', COMPLETED: 'Hoàn thành', CANCELLED: 'Đã huỷ' }[s] || s }
function statusVariant(s: string): any { return { PENDING: 'warning', CONFIRMED: 'info', COMPLETED: 'success', CANCELLED: 'error' }[s] || 'default' }
</script>
