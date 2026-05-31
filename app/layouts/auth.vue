<template>
  <div class="min-h-screen flex items-center justify-center relative overflow-hidden p-4">
    <!-- Background blobs -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-20" style="background: radial-gradient(circle, #6366f1, transparent); filter: blur(60px);" />
      <div class="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-15" style="background: radial-gradient(circle, #8b5cf6, transparent); filter: blur(60px);" />
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full opacity-10" style="background: radial-gradient(circle, #a855f7, transparent); filter: blur(80px);" />
    </div>

    <!-- Grid pattern -->
    <div class="absolute inset-0 opacity-[0.03]" style="background-image: linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px); background-size: 50px 50px;" />

    <!-- Card -->
    <div class="relative z-10 w-full max-w-md">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="inline-flex w-14 h-14 rounded-2xl gradient-bg items-center justify-center shadow-2xl shadow-indigo-500/40 mb-4">
          <svg class="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold gradient-text">CashBack</h1>
        <p class="text-sm text-slate-500 mt-1">Hoàn tiền thông minh</p>
      </div>

      <slot />
    </div>

    <AppToast />
  </div>
</template>
