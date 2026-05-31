<template>
  <aside
    class="fixed top-0 left-0 h-full z-30 flex flex-col w-[260px]"
    style="background: linear-gradient(180deg, #0a0a1a 0%, #100a2e 100%); border-right: 1px solid rgba(139,92,246,0.15);"
  >
    <!-- Logo -->
    <div class="flex items-center gap-3 px-5 py-5 border-b border-violet-500/10">
      <div class="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg" style="background: linear-gradient(135deg,#7c3aed,#a855f7)">
        <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      </div>
      <div>
        <p class="text-sm font-bold text-slate-100">Admin Panel</p>
        <p class="text-xs text-violet-400">CashBack System</p>
      </div>
    </div>

    <!-- Nav -->
    <nav class="flex-1 overflow-y-auto py-4 px-3">
      <p class="px-3 mb-2 text-xs font-semibold text-violet-600/60 uppercase tracking-widest">Quản trị</p>
      <div class="space-y-1">
        <NavItem v-for="item in adminNavItems" :key="item.to" :item="item" />
      </div>
      <p class="px-3 mt-5 mb-2 text-xs font-semibold text-violet-600/60 uppercase tracking-widest">Hệ thống</p>
      <div class="space-y-1">
        <NuxtLink
          to="/dashboard"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Về trang người dùng
        </NuxtLink>
      </div>
    </nav>

    <!-- Admin user -->
    <div class="px-3 py-4 border-t border-violet-500/10">
      <div class="flex items-center gap-3 px-3 py-2.5 rounded-xl glass">
        <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style="background: linear-gradient(135deg,#7c3aed,#a855f7)">
          {{ userInitial }}
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-slate-200 truncate">{{ authStore.user?.fullName }}</p>
          <p class="text-xs text-violet-400">Administrator</p>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
const authStore = useAuthStore()
const userInitial = computed(() => (authStore.user?.fullName || 'A').charAt(0).toUpperCase())

const adminNavItems = [
  { to: '/admin', label: 'Dashboard', icon: 'chart' },
  { to: '/admin/users', label: 'Người dùng', icon: 'users' },
  { to: '/admin/orders', label: 'Đơn hàng', icon: 'orders' },
  { to: '/admin/withdrawals', label: 'Rút tiền', icon: 'withdraw' },
]
</script>
