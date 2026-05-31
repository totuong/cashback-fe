<template>
  <div class="min-h-screen flex">
    <!-- Sidebar -->
    <TheSidebar :isOpen="sidebarOpen" />

    <!-- Overlay mobile -->
    <Transition name="fade">
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-20 bg-black/50 lg:hidden"
        @click="sidebarOpen = false"
      />
    </Transition>

    <!-- Main -->
    <div class="flex-1 flex flex-col min-h-screen" style="padding-left: 260px;">
      <TheHeader />

      <main class="flex-1 p-6" style="padding-top: calc(64px + 1.5rem);">
        <slot />
      </main>
    </div>

    <!-- Toasts -->
    <AppToast />
  </div>
</template>

<script setup lang="ts">
const sidebarOpen = ref(false)
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
