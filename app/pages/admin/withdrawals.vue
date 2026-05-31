<template>
  <div class="space-y-6">
    <!-- Stats row -->
    <div class="grid grid-cols-3 gap-4">
      <div class="glass rounded-2xl p-4 text-center">
        <p class="text-2xl font-bold text-amber-400">{{ pendingCount }}</p>
        <p class="text-xs text-slate-500 mt-1">Chờ duyệt</p>
      </div>
      <div class="glass rounded-2xl p-4 text-center">
        <p class="text-2xl font-bold text-emerald-400">{{ approvedCount }}</p>
        <p class="text-xs text-slate-500 mt-1">Đã duyệt</p>
      </div>
      <div class="glass rounded-2xl p-4 text-center">
        <p class="text-2xl font-bold text-red-400">{{ rejectedCount }}</p>
        <p class="text-xs text-slate-500 mt-1">Từ chối</p>
      </div>
    </div>

    <!-- Filter -->
    <AppCard>
      <div class="flex gap-3">
        <select v-model="statusFilter" class="glass border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none" style="background: rgba(255,255,255,0.04);">
          <option value="">Tất cả</option>
          <option value="PENDING">Chờ duyệt</option>
          <option value="APPROVED">Đã duyệt</option>
          <option value="REJECTED">Từ chối</option>
        </select>
        <AppButton variant="secondary" @click="fetchWithdrawals">Làm mới</AppButton>
      </div>
    </AppCard>

    <!-- List -->
    <AppCard title="Danh sách yêu cầu rút tiền">
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 5" :key="i" class="h-20 rounded-xl shimmer" />
      </div>

      <div v-else-if="withdrawals.length === 0" class="text-center py-10">
        <p class="text-4xl mb-2">✅</p>
        <p class="text-slate-400">Không có yêu cầu nào</p>
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="w in withdrawals"
          :key="w.id"
          class="glass rounded-xl p-4 flex items-start gap-4"
        >
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <p class="font-bold text-slate-100">{{ formatVND(w.amount) }}</p>
              <AppBadge :variant="w.status === 'PENDING' ? 'warning' : w.status === 'APPROVED' ? 'success' : 'error'" dot>
                {{ { PENDING: 'Chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Từ chối' }[w.status] || w.status }}
              </AppBadge>
            </div>
            <p class="text-sm text-slate-400">🏦 {{ w.bankName }} — <span class="font-mono">{{ w.bankAccountNumber }}</span></p>
            <p class="text-xs text-slate-500">{{ w.bankAccountName }}</p>
            <p v-if="w.adminNote" class="text-xs text-slate-500 mt-1 bg-white/5 rounded-lg px-3 py-1.5">📝 {{ w.adminNote }}</p>
            <p class="text-xs text-slate-600 mt-1">{{ formatDate(w.createdAt) }}</p>
          </div>

          <!-- Actions for PENDING -->
          <div v-if="w.status === 'PENDING'" class="flex flex-col gap-2 shrink-0">
            <AppButton variant="success" size="sm" @click="openApprove(w)">
              ✓ Duyệt
            </AppButton>
            <AppButton variant="danger" size="sm" @click="openReject(w)">
              ✗ Từ chối
            </AppButton>
          </div>
        </div>
      </div>
    </AppCard>

    <!-- Approve modal -->
    <AppModal v-model="showApprove" title="Xác nhận duyệt rút tiền">
      <p class="text-slate-300 text-sm mb-4">
        Xác nhận duyệt yêu cầu rút <span class="font-bold text-emerald-400">{{ formatVND(selectedWithdrawal?.amount || 0) }}</span>?
      </p>
      <template #footer>
        <AppButton variant="ghost" @click="showApprove = false">Huỷ</AppButton>
        <AppButton variant="success" :loading="actionLoading" @click="approve">Xác nhận duyệt</AppButton>
      </template>
    </AppModal>

    <!-- Reject modal -->
    <AppModal v-model="showReject" title="Từ chối rút tiền">
      <p class="text-slate-300 text-sm mb-3">Nhập lý do từ chối (tuỳ chọn):</p>
      <AppInput v-model="rejectNote" placeholder="Lý do từ chối..." />
      <template #footer>
        <AppButton variant="ghost" @click="showReject = false">Huỷ</AppButton>
        <AppButton variant="danger" :loading="actionLoading" @click="reject">Xác nhận từ chối</AppButton>
      </template>
    </AppModal>
  </div>
</template>

<script setup lang="ts">
import type { WithdrawalRequestResponse } from '~/types/api'

definePageMeta({ middleware: 'admin', layout: 'admin' })

const api = useApi()
const toast = useToast()
const withdrawals = ref<WithdrawalRequestResponse[]>([])
const loading = ref(true)
const statusFilter = ref('PENDING')
const showApprove = ref(false)
const showReject = ref(false)
const selectedWithdrawal = ref<WithdrawalRequestResponse | null>(null)
const rejectNote = ref('')
const actionLoading = ref(false)

const pendingCount = computed(() => withdrawals.value.filter(w => w.status === 'PENDING').length)
const approvedCount = computed(() => withdrawals.value.filter(w => w.status === 'APPROVED').length)
const rejectedCount = computed(() => withdrawals.value.filter(w => w.status === 'REJECTED').length)

onMounted(fetchWithdrawals)

async function fetchWithdrawals() {
  loading.value = true
  try {
    withdrawals.value = await api.get<WithdrawalRequestResponse[]>('/api/admin/withdrawals', {
      status: statusFilter.value || undefined,
    })
  } catch {} finally { loading.value = false }
}

function openApprove(w: WithdrawalRequestResponse) { selectedWithdrawal.value = w; showApprove.value = true }
function openReject(w: WithdrawalRequestResponse) { selectedWithdrawal.value = w; rejectNote.value = ''; showReject.value = true }

async function approve() {
  if (!selectedWithdrawal.value) return
  actionLoading.value = true
  try {
    await api.put(`/api/admin/withdrawals/${selectedWithdrawal.value.id}/approve`)
    toast.success('Đã duyệt yêu cầu rút tiền')
    showApprove.value = false
    await fetchWithdrawals()
  } catch (e: any) { toast.error('Lỗi', e?.message) } finally { actionLoading.value = false }
}

async function reject() {
  if (!selectedWithdrawal.value) return
  actionLoading.value = true
  try {
    await api.put(`/api/admin/withdrawals/${selectedWithdrawal.value.id}/reject`, { note: rejectNote.value })
    toast.success('Đã từ chối yêu cầu')
    showReject.value = false
    await fetchWithdrawals()
  } catch (e: any) { toast.error('Lỗi', e?.message) } finally { actionLoading.value = false }
}

function formatVND(n: number) { return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n) }
function formatDate(d?: string) { return d ? new Date(d).toLocaleString('vi-VN') : '' }
</script>
