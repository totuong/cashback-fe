<template>
  <div :class="['glass rounded-2xl p-5 flex items-center gap-4']">
    <div :class="['w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0', bgClass]">{{ icon }}</div>
    <div class="flex-1 min-w-0">
      <p class="text-xs text-slate-500 mb-1">{{ label }}</p>
      <div v-if="loading" class="h-6 w-20 rounded shimmer" />
      <p v-else-if="number" class="text-xl font-bold text-slate-100">{{ value.toLocaleString('vi-VN') }}</p>
      <p v-else class="text-xl font-bold text-slate-100">{{ formatVND(value) }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  label: string
  value: number
  icon: string
  color: 'indigo' | 'emerald' | 'amber' | 'blue' | 'violet'
  loading?: boolean
  number?: boolean
}>(), { loading: false, number: false })

const colorMap: Record<string, string> = {
  indigo: 'bg-indigo-500/15',
  emerald: 'bg-emerald-500/15',
  amber: 'bg-amber-500/15',
  blue: 'bg-blue-500/15',
  violet: 'bg-violet-500/15',
}
const bgClass = computed(() => colorMap[props.color])
function formatVND(n: number) { return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n) }
</script>
