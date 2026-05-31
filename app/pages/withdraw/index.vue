<template>
  <div class="space-y-6">
    <!-- Tabs -->
    <div class="flex gap-2 p-1 glass rounded-xl w-fit">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        @click="activeTab = tab.key"
        :class="['px-4 py-2 rounded-lg text-sm font-medium transition-all', activeTab === tab.key ? 'gradient-bg text-white shadow-lg shadow-indigo-500/25' : 'text-slate-400 hover:text-slate-200']"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Bank Accounts Tab -->
    <template v-if="activeTab === 'bank'">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Add bank account -->
        <AppCard title="Thêm tài khoản ngân hàng">
          <form @submit.prevent="addBankAccount" class="space-y-4">
            <AppInput v-model="bankForm.bankName" label="Ngân hàng" placeholder="Vietcombank, BIDV, Techcombank..." :error="bankErrors.bankName" required />
            <AppInput v-model="bankForm.bankCode" label="Mã ngân hàng (BIN)" placeholder="VCB" :error="bankErrors.bankCode" required />
            <AppInput v-model="bankForm.accountNumber" label="Số tài khoản" placeholder="1234567890" :error="bankErrors.accountNumber" required />
            <AppInput v-model="bankForm.accountName" label="Tên chủ tài khoản" placeholder="NGUYEN VAN A" :error="bankErrors.accountName" required />
            <AppButton type="submit" class="w-full" :loading="bankLoading">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
              Thêm tài khoản
            </AppButton>
          </form>
        </AppCard>

        <!-- Bank account list -->
        <AppCard title="Tài khoản đã liên kết">
          <div v-if="bankAccounts.length === 0" class="text-center py-8">
            <p class="text-3xl mb-2">🏦</p>
            <p class="text-sm text-slate-500">Chưa có tài khoản ngân hàng</p>
          </div>
          <div v-else class="space-y-3">
            <div
              v-for="acc in bankAccounts"
              :key="acc.id"
              class="glass rounded-xl p-4 flex items-start justify-between gap-3"
            >
              <div>
                <p class="font-semibold text-slate-200">{{ acc.bankName }}</p>
                <p class="text-sm text-slate-400 font-mono">{{ acc.accountNumber }}</p>
                <p class="text-xs text-slate-500 mt-1">{{ acc.accountName }}</p>
              </div>
              <button @click="deleteBankAccount(acc.id)" class="text-slate-600 hover:text-red-400 transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        </AppCard>
      </div>
    </template>

    <!-- Withdrawals Tab -->
    <template v-else>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Request withdrawal -->
        <AppCard title="Tạo yêu cầu rút tiền">
          <div class="glass rounded-xl p-4 mb-5" style="background: linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.1)); border-color: rgba(99,102,241,0.2);">
            <p class="text-xs text-slate-400 mb-1">Số dư khả dụng</p>
            <p class="text-2xl font-bold text-slate-100">{{ formatVND(balance) }}</p>
          </div>
          <form @submit.prevent="createWithdrawal" class="space-y-4">
            <div>
              <label class="text-sm font-medium text-slate-300 block mb-1.5">Tài khoản ngân hàng <span class="text-red-400">*</span></label>
              <select v-model="withdrawForm.bankAccountId" class="w-full glass border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-indigo-500/60 outline-none" style="background: rgba(255,255,255,0.04);" :class="withdrawErrors.bankAccountId ? 'border-red-500/60' : ''">
                <option value="">Chọn tài khoản ngân hàng</option>
                <option v-for="acc in bankAccounts" :key="acc.id" :value="acc.id">
                  {{ acc.bankName }} — {{ acc.accountNumber }}
                </option>
              </select>
              <p v-if="withdrawErrors.bankAccountId" class="text-xs text-red-400 mt-1">{{ withdrawErrors.bankAccountId }}</p>
            </div>
            <AppInput v-model="withdrawForm.amount" label="Số tiền (VND)" type="number" placeholder="100000" :error="withdrawErrors.amount" required />
            <AppButton type="submit" class="w-full" size="lg" :loading="withdrawLoading">
              Tạo yêu cầu rút tiền
            </AppButton>
          </form>
        </AppCard>

        <!-- Withdrawal history -->
        <AppCard title="Lịch sử rút tiền">
          <div v-if="withdrawals.length === 0" class="text-center py-8">
            <p class="text-3xl mb-2">💸</p>
            <p class="text-sm text-slate-500">Chưa có yêu cầu rút tiền</p>
          </div>
          <div v-else class="space-y-3">
            <div
              v-for="w in withdrawals"
              :key="w.id"
              class="glass rounded-xl p-4"
            >
              <div class="flex items-start justify-between mb-2">
                <div>
                  <p class="font-semibold text-slate-200">{{ formatVND(w.amount) }}</p>
                  <p class="text-xs text-slate-500">{{ w.bankName }} — {{ w.bankAccountNumber }}</p>
                </div>
                <AppBadge :variant="withdrawStatusVariant(w.status)" dot>{{ withdrawStatusLabel(w.status) }}</AppBadge>
              </div>
              <p v-if="w.adminNote" class="text-xs text-slate-500 bg-white/5 rounded-lg p-2">📝 {{ w.adminNote }}</p>
              <p class="text-xs text-slate-600 mt-2">{{ formatDate(w.createdAt) }}</p>
            </div>
          </div>
        </AppCard>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { BankAccountResponse, WithdrawalRequestResponse } from '~/types/api'

definePageMeta({ middleware: 'auth' })

const api = useApi()
const toast = useToast()

const activeTab = ref('bank')
const tabs = [
  { key: 'bank', label: '🏦 Tài khoản ngân hàng' },
  { key: 'withdraw', label: '💸 Rút tiền' },
]

// Bank accounts
const bankAccounts = ref<BankAccountResponse[]>([])
const bankLoading = ref(false)
const bankForm = reactive({ bankName: '', bankCode: '', accountNumber: '', accountName: '' })
const bankErrors = reactive({ bankName: '', bankCode: '', accountNumber: '', accountName: '' })

// Withdrawals
const withdrawals = ref<WithdrawalRequestResponse[]>([])
const withdrawLoading = ref(false)
const balance = ref(0)
const withdrawForm = reactive({ bankAccountId: '', amount: '' })
const withdrawErrors = reactive({ bankAccountId: '', amount: '' })

onMounted(async () => {
  await Promise.all([fetchBankAccounts(), fetchWithdrawals(), fetchBalance()])
})

async function fetchBankAccounts() {
  try { bankAccounts.value = await api.get<BankAccountResponse[]>('/api/bank-accounts') } catch {}
}

async function fetchWithdrawals() {
  try { withdrawals.value = await api.get<WithdrawalRequestResponse[]>('/api/withdrawals') } catch {}
}

async function fetchBalance() {
  try {
    const wallet = await api.get<{ balance: number }>('/api/wallet/dashboard')
    balance.value = wallet.balance
  } catch {}
}

async function addBankAccount() {
  Object.keys(bankErrors).forEach((k) => ((bankErrors as any)[k] = ''))
  let ok = true
  if (!bankForm.bankName) { bankErrors.bankName = 'Bắt buộc'; ok = false }
  if (!bankForm.bankCode) { bankErrors.bankCode = 'Bắt buộc'; ok = false }
  if (!bankForm.accountNumber) { bankErrors.accountNumber = 'Bắt buộc'; ok = false }
  if (!bankForm.accountName) { bankErrors.accountName = 'Bắt buộc'; ok = false }
  if (!ok) return
  bankLoading.value = true
  try {
    await api.post('/api/bank-accounts', { ...bankForm })
    toast.success('Đã thêm tài khoản ngân hàng')
    Object.assign(bankForm, { bankName: '', bankCode: '', accountNumber: '', accountName: '' })
    await fetchBankAccounts()
  } catch (e: any) { toast.error('Lỗi', e?.message) } finally { bankLoading.value = false }
}

async function deleteBankAccount(id: string) {
  try {
    await api.del(`/api/bank-accounts/${id}`)
    toast.success('Đã xoá tài khoản')
    await fetchBankAccounts()
  } catch (e: any) { toast.error('Lỗi', e?.message) }
}

async function createWithdrawal() {
  withdrawErrors.bankAccountId = ''; withdrawErrors.amount = ''
  let ok = true
  if (!withdrawForm.bankAccountId) { withdrawErrors.bankAccountId = 'Chọn tài khoản ngân hàng'; ok = false }
  const amt = Number(withdrawForm.amount)
  if (!amt || amt < 10000) { withdrawErrors.amount = 'Tối thiểu 10,000 VND'; ok = false }
  if (amt > balance.value) { withdrawErrors.amount = 'Vượt quá số dư'; ok = false }
  if (!ok) return
  withdrawLoading.value = true
  try {
    await api.post('/api/withdrawals', { bankAccountId: withdrawForm.bankAccountId, amount: amt })
    toast.success('Tạo yêu cầu rút tiền thành công')
    Object.assign(withdrawForm, { bankAccountId: '', amount: '' })
    await Promise.all([fetchWithdrawals(), fetchBalance()])
  } catch (e: any) { toast.error('Lỗi', e?.message) } finally { withdrawLoading.value = false }
}

function formatVND(n: number) { return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n) }
function formatDate(d?: string) { return d ? new Date(d).toLocaleDateString('vi-VN') : '' }
function withdrawStatusLabel(s: string) { return { PENDING: 'Chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Từ chối' }[s] || s }
function withdrawStatusVariant(s: string): any { return { PENDING: 'warning', APPROVED: 'success', REJECTED: 'error' }[s] || 'default' }
</script>
