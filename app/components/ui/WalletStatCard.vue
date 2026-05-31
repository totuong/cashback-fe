<template>
  <div>
    <div :class="['glass rounded-2xl p-5 flex items-center gap-4', glowClass]">
      <div :class="['w-12 h-12 rounded-xl flex items-center justify-center text-2xl', bgClass]">
        {{ icon }}
      </div>
      <div class="flex-1 min-w-0">
        <p class="text-xs text-slate-500 mb-1">{{ label }}</p>
        <div v-if="loading" class="h-6 w-24 rounded shimmer" />
        <p v-else class="text-xl font-bold text-slate-100">{{ formatVND(value) }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  label: string
  value: number
  icon: string
  color: 'indigo' | 'amber' | 'emerald' | 'violet'
  loading?: boolean
}>()

const colorMap = {
  indigo: { bg: 'bg-indigo-500/15', glow: 'glow-pulse' },
  amber: { bg: 'bg-amber-500/15', glow: '' },
  emerald: { bg: 'bg-emerald-500/15', glow: '' },
  violet: { bg: 'bg-violet-500/15', glow: '' },
}

const bgClass = computed(() => colorMap[props.color].bg)
const glowClass = computed(() => props.color === 'indigo' ? 'glow-pulse' : '')

function formatVND(amount: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
}
</script>
