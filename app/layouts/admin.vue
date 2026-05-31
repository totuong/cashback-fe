<template>
  <div class="min-h-screen flex" style="background: linear-gradient(135deg, #0a0a1a 0%, #0f0a2e 100%);">
    <TheAdminSidebar />
    <div class="flex-1 flex flex-col" style="padding-left: 260px;">
      <!-- Admin header -->
      <header
        class="flex items-center justify-between px-6"
        style="height: 64px; background: rgba(10,10,26,0.8); backdrop-filter: blur(16px); border-bottom: 1px solid rgba(139,92,246,0.12);"
      >
        <div>
          <h2 class="text-base font-semibold text-slate-100">{{ pageTitle }}</h2>
        </div>
        <div class="flex items-center gap-3">
          <AppBadge variant="warning" dot>Admin</AppBadge>
          <button @click="authStore.logout()" class="text-xs text-slate-500 hover:text-red-400 transition-colors flex items-center gap-1.5">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Đăng xuất
          </button>
        </div>
      </header>
      <main class="flex-1 p-6">
        <slot />
      </main>
    </div>
    <AppToast />
  </div>
</template>

<script setup lang="ts">
const authStore = useAuthStore()
const route = useRoute()

const adminPageTitles: Record<string, string> = {
  '/admin': 'Tổng quan hệ thống',
  '/admin/users': 'Quản lý người dùng',
  '/admin/orders': 'Quản lý đơn hàng',
  '/admin/withdrawals': 'Quản lý rút tiền',
}

const pageTitle = computed(() => adminPageTitles[route.path] || 'Admin')
</script>
