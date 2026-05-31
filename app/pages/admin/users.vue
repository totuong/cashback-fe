<template>
  <div class="space-y-6">
    <AppCard>
      <div class="flex flex-col sm:flex-row gap-3">
        <AppInput v-model="search" placeholder="Tìm theo tên, email, username..." class="flex-1">
          <template #prefix><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg></template>
        </AppInput>
        <select v-model="statusFilter" class="glass border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-violet-500/60 outline-none" style="background: rgba(255,255,255,0.04);">
          <option value="">Tất cả trạng thái</option>
          <option value="ACTIVE">Hoạt động</option>
          <option value="PENDING">Chờ xác thực</option>
          <option value="BLOCKED">Đã khoá</option>
        </select>
        <AppButton variant="secondary" @click="fetchUsers">Làm mới</AppButton>
      </div>
    </AppCard>

    <AppCard :title="`Danh sách người dùng`" :subtitle="`${total} tài khoản`">
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 8" :key="i" class="h-14 rounded-xl shimmer" />
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-white/8">
              <th class="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Người dùng</th>
              <th class="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Username</th>
              <th class="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Mã giới thiệu</th>
              <th class="text-center py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Trạng thái</th>
              <th class="text-left py-3 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ngày tạo</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/4">
            <tr v-for="user in users" :key="user.id" class="hover:bg-white/2 transition-colors">
              <td class="py-3 px-2">
                <div class="flex items-center gap-2.5">
                  <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style="background: linear-gradient(135deg,#7c3aed,#a855f7)">
                    {{ (user.fullName || user.username || '?').charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <p class="font-medium text-slate-200">{{ user.fullName }}</p>
                    <p class="text-xs text-slate-500">{{ user.email }}</p>
                  </div>
                </div>
              </td>
              <td class="py-3 px-2 text-slate-400 font-mono text-xs">@{{ user.username }}</td>
              <td class="py-3 px-2">
                <span class="font-mono text-xs bg-white/5 px-2 py-1 rounded">{{ user.referralCode }}</span>
              </td>
              <td class="py-3 px-2 text-center">
                <AppBadge :variant="user.status === 'ACTIVE' ? 'success' : user.status === 'PENDING' ? 'warning' : 'error'" dot>
                  {{ { ACTIVE: 'Hoạt động', PENDING: 'Chờ xác thực', BLOCKED: 'Đã khoá' }[user.status] || user.status }}
                </AppBadge>
              </td>
              <td class="py-3 px-2 text-xs text-slate-500">{{ formatDate(user.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <AppPagination v-if="totalPages > 1" :current-page="page" :total-pages="totalPages" :total="total" @change="p => { page = p; fetchUsers() }" />
    </AppCard>
  </div>
</template>

<script setup lang="ts">
import type { AdminUserItem, PageResponse } from '~/types/api'

definePageMeta({ middleware: 'admin', layout: 'admin' })

const api = useApi()
const users = ref<AdminUserItem[]>([])
const loading = ref(true)
const search = ref('')
const statusFilter = ref('')
const page = ref(1)
const totalPages = ref(1)
const total = ref(0)

onMounted(fetchUsers)

async function fetchUsers() {
  loading.value = true
  try {
    const data = await api.get<PageResponse<AdminUserItem>>('/api/admin/users', {
      page: page.value - 1, size: 10,
      status: statusFilter.value || undefined,
      search: search.value || undefined,
    })
    users.value = data.content
    totalPages.value = data.totalPages
    total.value = data.totalElements
  } catch {} finally { loading.value = false }
}

function formatDate(d?: string) { return d ? new Date(d).toLocaleDateString('vi-VN') : '' }
</script>
