<template>
  <div class="space-y-6">
    <!-- Filters -->
    <AppCard>
      <div class="flex flex-col sm:flex-row gap-3">
        <AppInput
          v-model="filters.search"
          placeholder="Tìm theo mã đơn, sản phẩm..."
          class="flex-1"
        >
          <template #prefix>
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </template>
        </AppInput>
        <select v-model="filters.status" class="glass border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-indigo-500/60 outline-none min-w-[140px]" style="background: rgba(255,255,255,0.04);">
          <option value="">Tất cả trạng thái</option>
          <option value="PENDING">Chờ xử lý</option>
          <option value="CONFIRMED">Đã xác nhận</option>
          <option value="COMPLETED">Hoàn thành</option>
          <option value="CANCELLED">Đã huỷ</option>
        </select>
        <AppButton variant="secondary" @click="fetchOrders">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          Làm mới
        </AppButton>
      </div>
    </AppCard>

    <!-- Table -->
    <AppCard title="Danh sách đơn hàng" :subtitle="`${totalElements} đơn hàng`">
      <!-- Loading skeleton -->
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 5" :key="i" class="h-14 rounded-xl shimmer" />
      </div>

      <!-- Empty -->
      <div v-else-if="orders.length === 0" class="text-center py-12">
        <p class="text-4xl mb-3">📦</p>
        <p class="text-slate-400 font-medium">Chưa có đơn hàng nào</p>
        <p class="text-sm text-slate-600 mt-1">Mua sắm qua link affiliate để nhận cashback</p>
      </div>

      <!-- Table -->
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-white/8">
              <th class="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Sản phẩm</th>
              <th class="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Platform</th>
              <th class="text-right py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Giá trị</th>
              <th class="text-right py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Cashback</th>
              <th class="text-center py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Trạng thái</th>
              <th class="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ngày</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/4">
            <tr
              v-for="order in orders"
              :key="order.id"
              class="hover:bg-white/2 transition-colors"
            >
              <td class="py-3 px-2">
                <p class="font-medium text-slate-200 truncate max-w-[200px]">{{ order.productName || 'Sản phẩm' }}</p>
                <p class="text-xs text-slate-500 font-mono">{{ order.platformOrderId }}</p>
              </td>
              <td class="py-3 px-2">
                <AppBadge variant="info">{{ order.platform }}</AppBadge>
              </td>
              <td class="py-3 px-2 text-right font-medium text-slate-200">{{ formatVND(order.totalSalesAmount) }}</td>
              <td class="py-3 px-2 text-right font-semibold text-emerald-400">+{{ formatVND(order.userCashbackAmount) }}</td>
              <td class="py-3 px-2 text-center">
                <AppBadge :variant="statusVariant(order.status)" dot>{{ statusLabel(order.status) }}</AppBadge>
              </td>
              <td class="py-3 px-2 text-xs text-slate-500">{{ formatDate(order.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <AppPagination
        v-if="totalPages > 1"
        :current-page="currentPage"
        :total-pages="totalPages"
        :total="totalElements"
        :page-size="pageSize"
        @change="onPageChange"
      />
    </AppCard>
  </div>
</template>

<script setup lang="ts">
import type { OrderResponse, PageResponse } from '~/types/api'

definePageMeta({ middleware: 'auth' })

const api = useApi()
const orders = ref<OrderResponse[]>([])
const loading = ref(true)
const currentPage = ref(1)
const totalPages = ref(1)
const totalElements = ref(0)
const pageSize = 10

const filters = reactive({ search: '', status: '' })

onMounted(fetchOrders)

async function fetchOrders() {
  loading.value = true
  try {
    const data = await api.get<PageResponse<OrderResponse>>('/api/orders', {
      page: currentPage.value - 1,
      size: pageSize,
      status: filters.status || undefined,
    })
    orders.value = Array.isArray(data) ? data : (data?.content || [])
    totalPages.value = Array.isArray(data) ? 1 : (data?.totalPages || 1)
    totalElements.value = Array.isArray(data) ? data.length : (data?.totalElements || 0)
  } catch {} finally { loading.value = false }
}

function onPageChange(p: number) { currentPage.value = p; fetchOrders() }
function formatVND(n: number) { return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n) }
function formatDate(d?: string) { return d ? new Date(d).toLocaleDateString('vi-VN') : '' }
function statusLabel(s: string) { return { PENDING: 'Chờ xử lý', CONFIRMED: 'Đã xác nhận', COMPLETED: 'Hoàn thành', CANCELLED: 'Đã huỷ' }[s] || s }
function statusVariant(s: string): 'warning' | 'info' | 'success' | 'error' | 'default' {
  return { PENDING: 'warning', CONFIRMED: 'info', COMPLETED: 'success', CANCELLED: 'error' }[s] as any || 'default'
}
</script>
