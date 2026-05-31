<template>
  <aside
    :class="[
      'fixed top-0 left-0 h-full z-30 flex flex-col transition-transform duration-300',
      'w-[260px]',
      isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
    ]"
    style="background: linear-gradient(180deg, #0d0d1a 0%, #13132b 100%); border-right: 1px solid rgba(255,255,255,0.06);"
  >
    <!-- Logo -->
    <div class="flex items-center gap-3 px-5 py-5 border-b border-white/5">
      <div class="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-indigo-500/30">
        <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div>
        <p class="text-sm font-bold text-slate-100">CashBack</p>
        <p class="text-xs text-slate-500">Hoàn tiền thông minh</p>
      </div>
    </div>

    <!-- Nav -->
    <nav class="flex-1 overflow-y-auto py-4 px-3">
      <div class="space-y-1">
        <p class="px-3 mb-2 text-xs font-semibold text-slate-600 uppercase tracking-widest">Menu</p>
        <NavItem v-for="item in navItems" :key="item.to" :item="item" />
      </div>
    </nav>

    <!-- User info -->
    <div class="px-3 py-4 border-t border-white/5">
      <div class="glass glass-hover rounded-xl px-3 py-3 flex items-center gap-3 cursor-pointer" @click="authStore.logout()">
        <div class="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-xs font-bold text-white shrink-0">
          {{ userInitial }}
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-slate-200 truncate">{{ authStore.user?.fullName || authStore.user?.username }}</p>
          <p class="text-xs text-slate-500 truncate">{{ authStore.user?.email }}</p>
        </div>
        <svg class="w-4 h-4 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
const authStore = useAuthStore()

const props = defineProps<{ isOpen?: boolean }>()

const userInitial = computed(() => {
  const name = authStore.user?.fullName || authStore.user?.username || '?'
  return name.charAt(0).toUpperCase()
})

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'home' },
  { to: '/orders', label: 'Đơn hàng', icon: 'orders' },
  { to: '/withdraw', label: 'Rút tiền', icon: 'wallet' },
  { to: '/affiliate', label: 'Affiliate', icon: 'share' },
]
</script>
