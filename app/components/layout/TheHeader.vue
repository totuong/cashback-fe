<template>
  <header
    class="fixed top-0 right-0 z-20 flex items-center justify-between px-6"
    :style="`left: 260px; height: 64px; background: rgba(13,13,26,0.8); backdrop-filter: blur(16px); border-bottom: 1px solid rgba(255,255,255,0.06);`"
  >
    <!-- Page title -->
    <div>
      <h1 class="text-base font-semibold text-slate-100">{{ pageTitle }}</h1>
      <p class="text-xs text-slate-500">{{ pageSubtitle }}</p>
    </div>

    <!-- Right actions -->
    <div class="flex items-center gap-3">
      <!-- Notification bell placeholder -->
      <button class="w-9 h-9 glass glass-hover rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors relative">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      </button>
      <!-- Avatar with Dropdown -->
      <div class="relative" ref="dropdownRef">
        <button
          @click="showDropdown = !showDropdown"
          class="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-indigo-500/25 cursor-pointer border-0 hover:scale-105 active:scale-95 transition-all focus:outline-none"
        >
          {{ userInitial }}
        </button>

        <!-- Dropdown Menu -->
        <Transition
          enter-active-class="transition duration-100 ease-out"
          enter-from-class="transform scale-95 opacity-0"
          enter-to-class="transform scale-100 opacity-100"
          leave-active-class="transition duration-75 ease-in"
          leave-from-class="transform scale-100 opacity-100"
          leave-to-class="transform scale-95 opacity-0"
        >
          <div
            v-if="showDropdown"
            class="absolute right-0 mt-2 w-48 rounded-xl glass border border-white/10 shadow-xl py-1 z-30 overflow-hidden"
            style="background: rgba(18,18,36,0.95); backdrop-filter: blur(20px);"
          >
            <div class="px-4 py-2 border-b border-white/8 text-left">
              <p class="text-xs text-slate-400">Đăng nhập với tư cách</p>
              <p class="text-sm font-bold text-slate-200 truncate mt-0.5">{{ authStore.user?.fullName || authStore.user?.username }}</p>
            </div>
            
            <NuxtLink
              to="/profile"
              @click="showDropdown = false"
              class="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-colors text-left w-full"
            >
              <span>👤</span> Hồ sơ cá nhân
            </NuxtLink>
            
            <button
              @click="handleLogout"
              class="flex items-center gap-2 px-4 py-2.5 text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors text-left w-full cursor-pointer border-0 bg-transparent"
            >
              <span>🚪</span> Đăng xuất
            </button>
          </div>
        </Transition>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const route = useRoute()
const authStore = useAuthStore()

const showDropdown = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)

// Auto close on click outside using VueUse
onClickOutside(dropdownRef, () => {
  showDropdown.value = false
})

async function handleLogout() {
  showDropdown.value = false
  await authStore.logout()
}

const userInitial = computed(() => {
  const name = authStore.user?.fullName || authStore.user?.username || '?'
  return name.charAt(0).toUpperCase()
})

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Tổng quan tài khoản của bạn' },
  '/orders': { title: 'Đơn hàng', subtitle: 'Lịch sử và trạng thái đơn hàng' },
  '/withdraw': { title: 'Rút tiền', subtitle: 'Quản lý tài khoản ngân hàng & rút tiền' },
  '/affiliate': { title: 'Affiliate', subtitle: 'Chương trình giới thiệu' },
  '/profile': { title: 'Hồ sơ cá nhân', subtitle: 'Quản lý thông tin tài khoản của bạn' },
}

const pageTitle = computed(() => pageTitles[route.path]?.title || 'CashBack')
const pageSubtitle = computed(() => pageTitles[route.path]?.subtitle || '')
</script>
